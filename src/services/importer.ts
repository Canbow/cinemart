import { TrackedShow, DiaryEntry } from '../types';
import { searchShows, getShowById } from './api';

export interface ParseResult {
  showsFound: number;
  episodesImported: number;
  errors: string[];
}

// Simple robust CSV parser handling quotes
function parseCsv(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') i++;
      row.push(current.trim());
      if (row.some(field => field.length > 0)) {
        lines.push(row);
      }
      row = [];
      current = '';
    } else {
      current += char;
    }
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current.trim());
    if (row.some(field => field.length > 0)) {
      lines.push(row);
    }
  }

  return lines;
}

// Import TV Time export (CSV format)
export async function importTvTimeCsv(
  csvContent: string,
  onProgress?: (progress: { current: number; total: number; showName: string }) => void
): Promise<{ library: Record<number, TrackedShow>; diary: DiaryEntry[]; count: number }> {
  const rows = parseCsv(csvContent);
  if (rows.length < 2) {
    throw new Error('CSV file is empty or invalid.');
  }

  const header = rows[0].map(h => h.toLowerCase().replace(/[\s_-]/g, ''));
  
  // Find column indices
  const showIndex = header.findIndex(h => h.includes('show') || h.includes('tvshow') || h.includes('title') || h.includes('series'));
  const seasonIndex = header.findIndex(h => h.includes('season'));
  const episodeIndex = header.findIndex(h => h.includes('episode') || h.includes('epnumber'));
  const dateIndex = header.findIndex(h => h.includes('date') || h.includes('updated') || h.includes('watched') || h.includes('seen'));

  if (showIndex === -1) {
    throw new Error('Could not detect show title column in CSV.');
  }

  // Group watched episodes by show name
  const showMap = new Map<string, Array<{ season: number; episode: number; date: string }>>();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const showName = row[showIndex];
    if (!showName) continue;

    const season = seasonIndex !== -1 ? parseInt(row[seasonIndex], 10) || 1 : 1;
    const episode = episodeIndex !== -1 ? parseInt(row[episodeIndex], 10) || 1 : 1;
    const date = dateIndex !== -1 && row[dateIndex] ? new Date(row[dateIndex]).toISOString() : new Date().toISOString();

    if (!showMap.has(showName)) {
      showMap.set(showName, []);
    }
    showMap.get(showName)!.push({ season, episode, date });
  }

  const library: Record<number, TrackedShow> = {};
  const diary: DiaryEntry[] = [];
  const showEntries = Array.from(showMap.entries());
  let processed = 0;

  for (const [name, watchedList] of showEntries) {
    processed++;
    if (onProgress) {
      onProgress({ current: processed, total: showEntries.length, showName: name });
    }

    try {
      // Find show on TVMaze
      const searchResults = await searchShows(name);
      if (!searchResults.length) continue;

      const matchedShow = searchResults[0];
      const fullShow = await getShowById(matchedShow.id);
      if (!fullShow || !fullShow.episodes) continue;

      const watchedEpisodes: Record<number, { episodeId: number; season: number; number: number; watchedAt: string }> = {};

      for (const watched of watchedList) {
        const foundEp = fullShow.episodes.find(
          ep => ep.season === watched.season && ep.number === watched.episode
        );

        if (foundEp) {
          watchedEpisodes[foundEp.id] = {
            episodeId: foundEp.id,
            season: foundEp.season,
            number: foundEp.number,
            watchedAt: watched.date,
          };

          diary.push({
            id: `import-${foundEp.id}-${watched.date}`,
            showId: fullShow.id,
            showName: fullShow.name,
            showPoster: fullShow.image?.medium,
            season: foundEp.season,
            episodeNumber: foundEp.number,
            episodeName: foundEp.name,
            watchedAt: watched.date,
            runtime: foundEp.runtime || fullShow.averageRuntime || 45,
          });
        }
      }

      const isCompleted = fullShow.status === 'Ended' &&
        fullShow.episodes.length > 0 &&
        Object.keys(watchedEpisodes).length >= fullShow.episodes.length;

      library[fullShow.id] = {
        show: fullShow,
        status: isCompleted ? 'completed' : 'watching',
        mediaType: 'show',
        addedAt: new Date().toISOString(),
        lastWatchedAt: watchedList[watchedList.length - 1]?.date || new Date().toISOString(),
        watchedEpisodes,
      };
    } catch (err) {
      console.warn(`Could not import show ${name}:`, err);
    }
  }

  return { library, diary, count: Object.keys(library).length };
}

// Import Up Next native JSON backup
export function importJsonBackup(jsonString: string): {
  library: Record<number, TrackedShow>;
  diary: DiaryEntry[];
} {
  const data = JSON.parse(jsonString);
  if (!data.library && !Array.isArray(data)) {
    throw new Error('Invalid Up Next backup file.');
  }

  const library = data.library || {};
  const diary = data.diary || [];

  return { library, diary };
}
