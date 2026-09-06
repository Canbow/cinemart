import { Show, Episode, CastMember } from '../types';

const BASE_URL = 'https://api.tvmaze.com';

// Clean HTML tags from TVMaze summaries
export function stripHtml(html?: string | null): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .trim();
}

// Popular shows IDs on TVMaze for instant discover shelf
export const POPULAR_SHOW_IDS = [
  44933, // Severance
  43535, // The Last of Us
  36754, // Shōgun
  33352, // Succession
  44778, // House of the Dragon
  55364, // The Bear
  48443, // Fallout
  2993,  // Stranger Things
  48113, // Slow Horses
  44391, // Ted Lasso
  169,   // Breaking Bad
  82,    // Game of Thrones
  32543, // Silo
  46896, // Arcane
  43253, // The White Lotus
  65766, // The Penguin
];

export async function searchShows(query: string): Promise<Show[]> {
  if (!query || query.trim().length === 0) return [];
  try {
    const res = await fetch(`${BASE_URL}/search/shows?q=${encodeURIComponent(query.trim())}`);
    if (!res.ok) throw new Error(`TVMaze search failed: ${res.statusText}`);
    const data = await res.json();
    return data.map((item: { show: Show }) => item.show);
  } catch (err) {
    console.error('Error searching shows:', err);
    return [];
  }
}

import { CURATED_MOVIES, searchLocalMovies, getMovieById } from './moviesData';

const CINEMETA_BASE = 'https://v3-cinemeta.strem.io';
const movieCache = new Map<number, Show>();

export function imdbToMovieId(imdbId: string): number {
  const numeric = Number(imdbId.replace(/\D/g, ''));
  return 10000000 + (numeric || Math.floor(Math.random() * 9000000));
}

export function movieIdToImdb(id: number): string | null {
  if (id < 10000000) return null;
  const num = id - 10000000;
  return `tt${String(num).padStart(7, '0')}`;
}

function cinemetaMetaToShow(meta: any, fallbackId?: number): Show {
  const imdbId = meta.imdb_id || meta.id;
  const numericId = fallbackId || (imdbId ? imdbToMovieId(imdbId) : 10000000 + Math.floor(Math.random() * 9000000));

  const runtimeMinutes = meta.runtime
    ? (typeof meta.runtime === 'number' ? meta.runtime : parseInt(meta.runtime, 10) || 120)
    : 120;

  const year = meta.year || meta.releaseInfo || (meta.released ? meta.released.slice(0, 4) : '2024');
  const premiered = meta.released ? meta.released.split('T')[0] : `${year}-01-01`;

  let genres: string[] = ['Movie'];
  if (Array.isArray(meta.genres) && meta.genres.length > 0) {
    genres = meta.genres;
  } else if (typeof meta.genre === 'string' && meta.genre.trim()) {
    genres = meta.genre.split(/[\s,]+/).filter(Boolean);
  }

  const director = Array.isArray(meta.director)
    ? meta.director.join(', ')
    : (meta.director || '');

  const posterUrl = meta.poster || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80';
  const backdropUrl = meta.background || posterUrl;

  const ratingNum = meta.imdbRating ? parseFloat(meta.imdbRating) : null;

  const show: Show = {
    id: numericId,
    name: meta.name || 'Untitled Movie',
    type: 'Movie',
    mediaType: 'movie',
    language: meta.country || 'English',
    genres: genres.length > 0 ? genres : ['Movie'],
    status: 'Released',
    runtime: runtimeMinutes,
    averageRuntime: runtimeMinutes,
    premiered,
    director,
    backdropImage: backdropUrl,
    rating: { average: ratingNum },
    externals: {
      imdb: imdbId || null,
    },
    image: {
      medium: posterUrl,
      original: backdropUrl,
    },
    summary: meta.description || '',
    episodes: [{
      id: numericId * 10,
      season: 1,
      number: 1,
      name: meta.name || 'Full Movie',
      airdate: premiered,
      airtime: '',
      runtime: runtimeMinutes,
      image: {
        medium: posterUrl,
        original: backdropUrl,
      },
      summary: meta.description || '',
    }],
  };

  movieCache.set(numericId, show);
  return show;
}

export async function searchMovies(query: string): Promise<Show[]> {
  if (!query || !query.trim()) return [];
  const q = query.trim();
  const localMatches = searchLocalMovies(q);

  try {
    const res = await fetch(`${CINEMETA_BASE}/catalog/movie/top/search=${encodeURIComponent(q)}.json`);
    if (res.ok) {
      const data = await res.json();
      const metas = data.metas || [];
      const cinemetaShows = metas.slice(0, 20).map((m: any) => cinemetaMetaToShow(m));

      // Combine with local curated matches, deduplicating by normalized title
      const existingNames = new Set(cinemetaShows.map((s: Show) => s.name.toLowerCase()));
      const uniqueLocal = localMatches.filter(l => !existingNames.has(l.name.toLowerCase()));

      const combined = [...cinemetaShows, ...uniqueLocal];
      return combined.length > 0 ? combined : localMatches;
    }
  } catch (err) {
    console.warn('Cinemeta movie search error, falling back to local database:', err);
  }

  return localMatches;
}

export async function searchMedia(query: string, mediaType: 'all' | 'show' | 'movie' = 'all'): Promise<Show[]> {
  if (!query || !query.trim()) return [];

  if (mediaType === 'show') {
    const shows = await searchShows(query);
    return shows.map(s => ({ ...s, mediaType: 'show' as const }));
  }

  if (mediaType === 'movie') {
    return await searchMovies(query);
  }

  // All: Run both in parallel
  const [shows, movies] = await Promise.all([
    searchShows(query),
    searchMovies(query)
  ]);

  const taggedShows = shows.map(s => ({ ...s, mediaType: 'show' as const }));
  return [...movies, ...taggedShows];
}

export async function fetchPopularMovies(): Promise<Show[]> {
  try {
    const res = await fetch(`${CINEMETA_BASE}/catalog/movie/top.json`);
    if (res.ok) {
      const data = await res.json();
      const metas = data.metas || [];
      if (metas.length > 0) {
        return metas.slice(0, 20).map((m: any) => cinemetaMetaToShow(m));
      }
    }
  } catch (err) {
    console.warn('Cinemeta fetchPopularMovies error, falling back to curated movies:', err);
  }

  return CURATED_MOVIES;
}

export async function getShowById(id: number): Promise<Show | null> {
  // Check cached movie first
  if (movieCache.has(id)) {
    return movieCache.get(id)!;
  }

  // If local curated movie
  if (id >= 100000 && id < 10000000) {
    const local = getMovieById(id);
    if (local) return local;
  }

  // If Cinemeta movie ID
  if (id >= 10000000) {
    const imdbId = movieIdToImdb(id);
    if (imdbId) {
      try {
        const res = await fetch(`${CINEMETA_BASE}/meta/movie/${imdbId}.json`);
        if (res.ok) {
          const data = await res.json();
          if (data.meta) {
            return cinemetaMetaToShow(data.meta, id);
          }
        }
      } catch (err) {
        console.warn(`Error fetching Cinemeta movie ${imdbId}:`, err);
      }
    }
    const fallback = getMovieById(id);
    if (fallback) return fallback;
  }

  // TV Show from TVMaze
  try {
    const res = await fetch(`${BASE_URL}/shows/${id}?embed=episodes`);
    if (!res.ok) throw new Error(`Failed to fetch show ${id}`);
    const data = await res.json();
    return {
      ...data,
      mediaType: 'show',
      episodes: data._embedded?.episodes || []
    };
  } catch (err) {
    console.error(`Error fetching show ${id}:`, err);
    return null;
  }
}

export async function getShowEpisodes(id: number): Promise<Episode[]> {
  if (id >= 100000) {
    const movie = await getShowById(id);
    return movie?.episodes || [];
  }
  try {
    const res = await fetch(`${BASE_URL}/shows/${id}/episodes`);
    if (!res.ok) throw new Error(`Failed to fetch episodes for show ${id}`);
    return await res.json();
  } catch (err) {
    console.error(`Error fetching episodes for show ${id}:`, err);
    return [];
  }
}

export async function getShowCast(id: number): Promise<CastMember[]> {
  if (id >= 100000) {
    // If movie, construct cast list from metadata
    const movie = await getShowById(id);
    const cast: CastMember[] = [];
    if (movie?.director) {
      cast.push({
        person: { id: 9999, name: movie.director },
        character: { name: 'Director' }
      });
    }

    if (id >= 10000000) {
      const imdbId = movieIdToImdb(id);
      if (imdbId) {
        try {
          const res = await fetch(`${CINEMETA_BASE}/meta/movie/${imdbId}.json`);
          if (res.ok) {
            const data = await res.json();
            const rawCast = data.meta?.cast;
            if (Array.isArray(rawCast)) {
              rawCast.slice(0, 10).forEach((actorName: string, idx: number) => {
                cast.push({
                  person: { id: 20000 + idx, name: actorName },
                  character: { name: 'Cast' }
                });
              });
            }
          }
        } catch {
          // ignore
        }
      }
    }
    return cast;
  }

  try {
    const res = await fetch(`${BASE_URL}/shows/${id}/cast`);
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error(`Error fetching cast for show ${id}:`, err);
    return [];
  }
}

export async function fetchPopularShows(): Promise<Show[]> {
  const promises = POPULAR_SHOW_IDS.slice(0, 10).map(id =>
    fetch(`${BASE_URL}/shows/${id}`)
      .then(r => r.ok ? r.json() : null)
      .catch(() => null)
  );
  const results = await Promise.all(promises);
  return results
    .filter((show): show is Show => show !== null)
    .map(s => ({ ...s, mediaType: 'show' as const }));
}

// Format air date string nicely e.g. "Tomorrow", "Tonight", "Fri, Mar 15"
export function formatAirDate(airdate?: string | null, airtime?: string | null): string {
  if (!airdate) return 'TBA';
  
  const [year, month, day] = airdate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const now = new Date();
  
  // Set both to midnight for day comparison
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((targetDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let timeString = '';
  if (airtime && airtime.trim()) {
    const [h, m] = airtime.split(':').map(Number);
    const hour12 = h % 12 || 12;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const minStr = m < 10 ? `0${m}` : m;
    timeString = ` at ${hour12}:${minStr} ${ampm}`;
  }

  if (diffDays === 0) {
    return `Tonight${timeString}`;
  } else if (diffDays === 1) {
    return `Tomorrow${timeString}`;
  } else if (diffDays === -1) {
    return 'Yesterday';
  } else if (diffDays < -1 && diffDays > -7) {
    return `${Math.abs(diffDays)} days ago`;
  } else if (diffDays > 1 && diffDays < 7) {
    const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
    return `This ${weekday}${timeString}`;
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  }
}

// Calculate countdown string (e.g. "in 4 hours", "in 2 days")
export function getCountdown(airdate?: string | null, airtime?: string | null, airstamp?: string | null): { text: string; isTonight: boolean; hasAired: boolean } {
  if (!airdate && !airstamp) {
    return { text: 'Date TBA', isTonight: false, hasAired: false };
  }

  const now = new Date();
  let targetDate: Date;

  if (airstamp) {
    targetDate = new Date(airstamp);
  } else {
    const [y, m, d] = (airdate || '').split('-').map(Number);
    let h = 20; // default 8pm if airtime not given
    let min = 0;
    if (airtime) {
      const parts = airtime.split(':').map(Number);
      if (parts.length >= 2) {
        h = parts[0];
        min = parts[1];
      }
    }
    targetDate = new Date(y, m - 1, d, h, min);
  }

  const diffMs = targetDate.getTime() - now.getTime();

  if (diffMs <= 0) {
    return { text: 'Aired', isTonight: false, hasAired: true };
  }

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const isToday = targetDate.toDateString() === now.toDateString();

  if (diffHours < 1) {
    const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return { text: `in ${mins}m`, isTonight: isToday, hasAired: false };
  } else if (diffHours < 24) {
    return { text: `in ${diffHours}h`, isTonight: isToday, hasAired: false };
  } else if (diffDays === 1) {
    return { text: 'Tomorrow', isTonight: false, hasAired: false };
  } else {
    return { text: `in ${diffDays}d`, isTonight: false, hasAired: false };
  }
}
