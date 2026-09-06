import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import {
  Show,
  Episode,
  TrackedShow,
  WatchStatus,
  ReadyNowItem,
  UpcomingItem,
  DiaryEntry,
  UserStats,
  ShowWatchStats,
  AppSettings,
  MediaType,
} from '../types';
import {
  loadLibrary,
  saveLibrary,
  loadDiary,
  saveDiary,
  loadSettings,
  saveSettings,
} from '../services/storage';
import { getShowById, getCountdown, POPULAR_SHOW_IDS } from '../services/api';

interface AppContextType {
  library: Record<number, TrackedShow>;
  diary: DiaryEntry[];
  settings: AppSettings;
  mediaTypeFilter: 'all' | 'show' | 'movie';
  setMediaTypeFilter: (filter: 'all' | 'show' | 'movie') => void;
  activeTab: 'up-next' | 'upcoming' | 'library' | 'search' | 'stats';
  selectedShowId: number | null;
  isSettingsOpen: boolean;
  isLoading: boolean;
  readyNowItems: ReadyNowItem[];
  upcomingItems: UpcomingItem[];
  tonightItems: UpcomingItem[];
  stats: UserStats;

  // Actions
  setActiveTab: (tab: 'up-next' | 'upcoming' | 'library' | 'search' | 'stats') => void;
  setSelectedShowId: (id: number | null) => void;
  setIsSettingsOpen: (open: boolean) => void;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  addShow: (show: Show, status?: WatchStatus, startOption?: 'start' | 'caught_up' | 'custom', customSeason?: number, customEpisode?: number) => Promise<void>;
  removeShow: (showId: number) => void;
  updateShowStatus: (showId: number, status: WatchStatus) => void;
  toggleEpisodeWatched: (showId: number, episodeId: number, rating?: number) => void;
  markSeasonWatched: (showId: number, seasonNumber: number) => void;
  markAllPreviousWatched: (showId: number, upToEpisodeId: number) => void;
  rateShow: (showId: number, rating: number) => void;
  importData: (newLib: Record<number, TrackedShow>, newDiary: DiaryEntry[]) => void;
  resetLibrary: () => void;
  loadDemoLibrary: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [library, setLibrary] = useState<Record<number, TrackedShow>>({});
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'dark',
    accentColor: 'blue',
    compactMode: false,
    includeSpecials: false,
  });
  const [mediaTypeFilter, setMediaTypeFilter] = useState<'all' | 'show' | 'movie'>('all');
  const [activeTab, setActiveTab] = useState<'up-next' | 'upcoming' | 'library' | 'search' | 'stats'>('up-next');
  const [selectedShowId, setSelectedShowId] = useState<number | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize storage
  useEffect(() => {
    async function init() {
      try {
        const [savedLib, savedDiary, savedSettings] = await Promise.all([
          loadLibrary(),
          loadDiary(),
          loadSettings(),
        ]);
        setLibrary(savedLib);
        setDiary(savedDiary);
        setSettings(savedSettings);

        // Apply theme to document
        if (savedSettings.theme === 'light') {
          document.documentElement.classList.remove('dark');
        } else {
          document.documentElement.classList.add('dark');
        }
      } catch (err) {
        console.error('Failed to load initial data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, []);

  // Sync to storage on updates
  const updateLibraryState = useCallback((newLib: Record<number, TrackedShow>) => {
    setLibrary(newLib);
    saveLibrary(newLib);
  }, []);

  const updateDiaryState = useCallback((newDiary: DiaryEntry[]) => {
    setDiary(newDiary);
    saveDiary(newDiary);
  }, []);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      saveSettings(updated);
      if (updated.theme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
      return updated;
    });
  }, []);

  // Compute "Ready Now" episodes
  const readyNowItems = useMemo<ReadyNowItem[]>(() => {
    const items: ReadyNowItem[] = [];
    const now = new Date();

    Object.values(library).forEach(trackedShow => {
      const isMovie = trackedShow.mediaType === 'movie' || trackedShow.show.type === 'Movie';

      // Apply mediaTypeFilter
      if (mediaTypeFilter === 'show' && isMovie) return;
      if (mediaTypeFilter === 'movie' && !isMovie) return;

      if (isMovie) {
        // Movies on watching or plan_to_watch queue are Ready Now if unwatched
        if (trackedShow.status === 'watching' || trackedShow.status === 'plan_to_watch') {
          const isWatched = Object.keys(trackedShow.watchedEpisodes).length > 0;
          if (!isWatched) {
            const ep: Episode = trackedShow.show.episodes?.[0] || {
              id: trackedShow.show.id * 10,
              season: 1,
              number: 1,
              name: 'Feature Film',
              airdate: trackedShow.show.premiered || '2024-01-01',
              airtime: '',
              runtime: trackedShow.show.runtime || trackedShow.show.averageRuntime || 120,
              image: trackedShow.show.image,
              summary: trackedShow.show.summary,
            };

            items.push({
              trackedShow,
              nextEpisode: ep,
              seasonProgress: { watched: 0, total: 1, percent: 0 },
              showProgress: { watched: 0, total: 1, percent: 0 },
            });
          }
        }
        return;
      }

      // TV Shows logic: must be actively watching
      if (trackedShow.status !== 'watching') return;
      const episodes = trackedShow.show.episodes || [];
      if (!episodes.length) return;

      // Filter out specials if disabled
      const regularEpisodes = settings.includeSpecials
        ? episodes
        : episodes.filter(ep => ep.season > 0);

      // Sort episodes chronologically: season asc, number asc
      const sorted = [...regularEpisodes].sort((a, b) => {
        if (a.season !== b.season) return a.season - b.season;
        return a.number - b.number;
      });

      // Filter aired episodes (airdate <= now)
      const airedEpisodes = sorted.filter(ep => {
        if (!ep.airdate && !ep.airstamp) return false;
        const airTime = ep.airstamp ? new Date(ep.airstamp) : new Date(`${ep.airdate}T23:59:59`);
        return airTime <= now;
      });

      // Find first unwatched aired episode
      const nextEpisode = airedEpisodes.find(ep => !trackedShow.watchedEpisodes[ep.id]);

      if (nextEpisode) {
        const seasonEpisodes = regularEpisodes.filter(e => e.season === nextEpisode.season);
        const watchedInSeason = seasonEpisodes.filter(e => trackedShow.watchedEpisodes[e.id]).length;
        const totalInSeason = seasonEpisodes.length;

        const watchedOverall = regularEpisodes.filter(e => trackedShow.watchedEpisodes[e.id]).length;
        const totalOverall = regularEpisodes.length;

        items.push({
          trackedShow,
          nextEpisode,
          seasonProgress: {
            watched: watchedInSeason,
            total: totalInSeason,
            percent: totalInSeason > 0 ? Math.round((watchedInSeason / totalInSeason) * 100) : 0,
          },
          showProgress: {
            watched: watchedOverall,
            total: totalOverall,
            percent: totalOverall > 0 ? Math.round((watchedOverall / totalOverall) * 100) : 0,
          },
        });
      }
    });

    // Sort: most recently watched first, then title
    return items.sort((a, b) => {
      const dateA = a.trackedShow.lastWatchedAt || a.trackedShow.addedAt;
      const dateB = b.trackedShow.lastWatchedAt || b.trackedShow.addedAt;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
  }, [library, settings.includeSpecials, mediaTypeFilter]);

  // Compute "Upcoming" episodes (future airings for tracked shows)
  const upcomingItems = useMemo<UpcomingItem[]>(() => {
    const items: UpcomingItem[] = [];
    const now = new Date();

    Object.values(library).forEach(trackedShow => {
      if (trackedShow.status === 'dropped') return;
      const isMovie = trackedShow.mediaType === 'movie' || trackedShow.show.type === 'Movie';
      if (mediaTypeFilter === 'show' && isMovie) return;
      if (mediaTypeFilter === 'movie' && !isMovie) return;
      const episodes = trackedShow.show.episodes || [];
      if (!episodes.length) return;

      episodes.forEach(ep => {
        if (!ep.airdate && !ep.airstamp) return;
        const airDateObj = ep.airstamp
          ? new Date(ep.airstamp)
          : new Date(`${ep.airdate}T${ep.airtime || '20:00'}:00`);

        // Check if airing in the future or today
        const diffMs = airDateObj.getTime() - now.getTime();
        const isToday = airDateObj.toDateString() === now.toDateString();

        // Not watched yet and airs in future (or later today)
        if (!trackedShow.watchedEpisodes[ep.id] && (diffMs > -1000 * 60 * 60 * 2 || isToday)) {
          const countdown = getCountdown(ep.airdate, ep.airtime, ep.airstamp);
          items.push({
            trackedShow,
            episode: ep,
            airDateObj,
            isTonight: countdown.isTonight,
            timeUntilAir: countdown.text,
          });
        }
      });
    });

    // Sort nearest first
    return items.sort((a, b) => a.airDateObj.getTime() - b.airDateObj.getTime());
  }, [library, mediaTypeFilter]);

  const tonightItems = useMemo(() => {
    return upcomingItems.filter(item => item.isTonight);
  }, [upcomingItems]);

  // Compute User Statistics
  const stats = useMemo<UserStats>(() => {
    let totalMinutes = 0;
    const watchedEpisodeIds = new Set<number>();
    const genreMap: Record<string, number> = {};

    Object.values(library).forEach(trackedShow => {
      const episodes = trackedShow.show.episodes || [];
      const defaultEpRuntime = trackedShow.show.averageRuntime || trackedShow.show.runtime || 45;

      Object.keys(trackedShow.watchedEpisodes).forEach(idStr => {
        const epId = Number(idStr);
        if (!watchedEpisodeIds.has(epId)) {
          watchedEpisodeIds.add(epId);
          const ep = episodes.find(e => e.id === epId);
          totalMinutes += ep?.runtime || defaultEpRuntime;
        }
      });

      // Genre tally
      if (Object.keys(trackedShow.watchedEpisodes).length > 0) {
        trackedShow.show.genres.forEach(g => {
          genreMap[g] = (genreMap[g] || 0) + 1;
        });
      }
    });

    const totalDays = Math.floor(totalMinutes / (60 * 24));
    const totalHours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const totalRemainingMinutes = totalMinutes % 60;

    const totalGenresCount = Object.values(genreMap).reduce((acc, curr) => acc + curr, 0);
    const genreBreakdown = Object.entries(genreMap)
      .map(([genre, count]) => ({
        genre,
        count,
        percentage: totalGenresCount > 0 ? Math.round((count / totalGenresCount) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const totalShowsCompleted = Object.values(library).filter(s => s.status === 'completed').length;
    const totalShowsTracking = Object.values(library).filter(s => s.status === 'watching').length;

    // Calculate individual watch time for each show
    const showWatchStats: ShowWatchStats[] = [];

    Object.values(library).forEach(trackedShow => {
      const episodes = trackedShow.show.episodes || [];
      const defaultEpRuntime = trackedShow.show.averageRuntime || trackedShow.show.runtime || 45;
      const watchedEpIds = Object.keys(trackedShow.watchedEpisodes).map(Number);

      if (watchedEpIds.length === 0) return;

      let showMinutes = 0;
      watchedEpIds.forEach(epId => {
        const ep = episodes.find(e => e.id === epId);
        showMinutes += ep?.runtime || defaultEpRuntime;
      });

      const regularEpisodes = episodes.filter(e => e.season > 0);
      const totalEpisodes = (regularEpisodes.length > 0 ? regularEpisodes.length : episodes.length) || watchedEpIds.length;
      const percentWatched = Math.min(100, Math.round((watchedEpIds.length / totalEpisodes) * 100));

      const sDays = Math.floor(showMinutes / (60 * 24));
      const sHours = Math.floor((showMinutes % (60 * 24)) / 60);
      const sMins = showMinutes % 60;

      let formattedTime = '';
      if (sDays > 0) {
        formattedTime = `${sDays}d ${sHours}h ${sMins}m`;
      } else if (sHours > 0) {
        formattedTime = `${sHours}h ${sMins}m`;
      } else {
        formattedTime = `${sMins}m`;
      }

      const percentOfTotal = totalMinutes > 0 ? Math.round((showMinutes / totalMinutes) * 100) : 0;

      showWatchStats.push({
        showId: trackedShow.show.id,
        showName: trackedShow.show.name,
        showPoster: trackedShow.show.image?.medium || trackedShow.show.image?.original,
        network: trackedShow.show.webChannel?.name || trackedShow.show.network?.name,
        status: trackedShow.status,
        episodesWatched: watchedEpIds.length,
        totalEpisodes,
        percentWatched,
        totalMinutesWatched: showMinutes,
        days: sDays,
        hours: sHours,
        minutes: sMins,
        formattedTime,
        percentOfTotalWatchTime: percentOfTotal,
      });
    });

    // Sort shows by most time watched descending
    showWatchStats.sort((a, b) => b.totalMinutesWatched - a.totalMinutesWatched);

    return {
      totalEpisodesWatched: watchedEpisodeIds.size,
      totalTimeMinutes: totalMinutes,
      totalShowsTracking,
      totalShowsCompleted,
      days: totalDays,
      hours: totalHours,
      minutes: totalRemainingMinutes,
      genreBreakdown,
      showWatchStats,
    };
  }, [library]);

  // Add show or movie to library
  const addShow = useCallback(async (
    show: Show,
    status: WatchStatus = 'watching',
    startOption: 'start' | 'caught_up' | 'custom' = 'start',
    customSeason?: number,
    customEpisode?: number
  ) => {
    // If episodes aren't embedded yet, fetch full details
    let fullShow = show;
    if (!fullShow.episodes || fullShow.episodes.length === 0) {
      const fetched = await getShowById(show.id);
      if (fetched) fullShow = fetched;
    }

    const isMovie = show.mediaType === 'movie' || show.type === 'Movie';
    const mediaType: MediaType = isMovie ? 'movie' : 'show';

    let episodes = fullShow.episodes || [];
    if (isMovie && episodes.length === 0) {
      episodes = [{
        id: fullShow.id * 10,
        season: 1,
        number: 1,
        name: fullShow.name,
        airdate: fullShow.premiered || '2024-01-01',
        airtime: '',
        runtime: fullShow.runtime || fullShow.averageRuntime || 120,
        image: fullShow.image,
        summary: fullShow.summary,
      }];
      fullShow = { ...fullShow, mediaType: 'movie', episodes };
    }

    const watchedEpisodes: Record<number, { episodeId: number; season: number; number: number; watchedAt: string }> = {};
    const newDiaryEntries: DiaryEntry[] = [];
    const nowIso = new Date().toISOString();
    const now = new Date();

    if (startOption === 'caught_up' || status === 'completed') {
      // Mark all aired episodes as watched
      episodes.forEach(ep => {
        const airTime = ep.airstamp ? new Date(ep.airstamp) : new Date(`${ep.airdate}T23:59:59`);
        if (airTime <= now || isMovie) {
          watchedEpisodes[ep.id] = {
            episodeId: ep.id,
            season: ep.season,
            number: ep.number,
            watchedAt: nowIso,
          };
          newDiaryEntries.push({
            id: `entry-${ep.id}-${Date.now()}`,
            showId: fullShow.id,
            showName: fullShow.name,
            showPoster: fullShow.image?.medium,
            season: ep.season,
            episodeNumber: ep.number,
            episodeName: ep.name,
            watchedAt: nowIso,
            runtime: ep.runtime || fullShow.averageRuntime || 120,
          });
        }
      });
    } else if (startOption === 'custom' && customSeason !== undefined && customEpisode !== undefined) {
      // Mark all episodes before this specific episode as watched
      episodes.forEach(ep => {
        if (
          ep.season < customSeason ||
          (ep.season === customSeason && ep.number < customEpisode)
        ) {
          watchedEpisodes[ep.id] = {
            episodeId: ep.id,
            season: ep.season,
            number: ep.number,
            watchedAt: nowIso,
          };
          newDiaryEntries.push({
            id: `entry-${ep.id}-${Date.now()}`,
            showId: fullShow.id,
            showName: fullShow.name,
            showPoster: fullShow.image?.medium,
            season: ep.season,
            episodeNumber: ep.number,
            episodeName: ep.name,
            watchedAt: nowIso,
            runtime: ep.runtime || fullShow.averageRuntime || 45,
          });
        }
      });
    }

    const newTrackedShow: TrackedShow = {
      show: fullShow,
      status: isMovie && (startOption === 'caught_up' || status === 'completed') ? 'completed' : status,
      mediaType,
      addedAt: nowIso,
      lastWatchedAt: newDiaryEntries.length > 0 ? nowIso : undefined,
      watchedEpisodes,
    };

    const nextLib = { ...library, [fullShow.id]: newTrackedShow };
    updateLibraryState(nextLib);

    if (newDiaryEntries.length > 0) {
      updateDiaryState([...newDiaryEntries, ...diary]);
    }
  }, [library, diary, updateLibraryState, updateDiaryState]);

  // Remove show from library
  const removeShow = useCallback((showId: number) => {
    const nextLib = { ...library };
    delete nextLib[showId];
    updateLibraryState(nextLib);
  }, [library, updateLibraryState]);

  // Update show status
  const updateShowStatus = useCallback((showId: number, status: WatchStatus) => {
    const existing = library[showId];
    if (!existing) return;
    const updated: TrackedShow = { ...existing, status };
    updateLibraryState({ ...library, [showId]: updated });
  }, [library, updateLibraryState]);

  // Toggle single episode watched/unwatched
  const toggleEpisodeWatched = useCallback((showId: number, episodeId: number, rating?: number) => {
    const existing = library[showId];
    if (!existing) return;

    const episodes = existing.show.episodes || [];
    const ep = episodes.find(e => e.id === episodeId);
    if (!ep) return;

    const isCurrentlyWatched = !!existing.watchedEpisodes[episodeId];
    const nextWatchedEpisodes = { ...existing.watchedEpisodes };
    const nowIso = new Date().toISOString();

    if (isCurrentlyWatched) {
      delete nextWatchedEpisodes[episodeId];
      // Remove from diary
      const nextDiary = diary.filter(d => !(d.showId === showId && d.season === ep.season && d.episodeNumber === ep.number));
      updateDiaryState(nextDiary);

      updateLibraryState({
        ...library,
        [showId]: {
          ...existing,
          watchedEpisodes: nextWatchedEpisodes,
        },
      });
    } else {
      nextWatchedEpisodes[episodeId] = {
        episodeId,
        season: ep.season,
        number: ep.number,
        watchedAt: nowIso,
        rating,
      };

      const newEntry: DiaryEntry = {
        id: `entry-${episodeId}-${Date.now()}`,
        showId,
        showName: existing.show.name,
        showPoster: existing.show.image?.medium,
        season: ep.season,
        episodeNumber: ep.number,
        episodeName: ep.name,
        watchedAt: nowIso,
        rating,
        runtime: ep.runtime || existing.show.averageRuntime || 45,
      };

      const nextDiary = [newEntry, ...diary];
      updateDiaryState(nextDiary);

      // If all episodes are now watched and show ended, or it's a movie, mark completed!
      const isMovie = existing.mediaType === 'movie' || existing.show.type === 'Movie';
      const totalRegularEpisodes = episodes.filter(e => e.season > 0).length;
      const isCompleted = isMovie || (existing.show.status === 'Ended' &&
        Object.keys(nextWatchedEpisodes).length >= totalRegularEpisodes);

      updateLibraryState({
        ...library,
        [showId]: {
          ...existing,
          status: isCompleted ? 'completed' : existing.status === 'plan_to_watch' ? 'watching' : existing.status,
          lastWatchedAt: nowIso,
          watchedEpisodes: nextWatchedEpisodes,
        },
      });
    }
  }, [library, diary, updateLibraryState, updateDiaryState]);

  // Mark an entire season watched
  const markSeasonWatched = useCallback((showId: number, seasonNumber: number) => {
    const existing = library[showId];
    if (!existing) return;

    const episodes = existing.show.episodes || [];
    const seasonEps = episodes.filter(e => e.season === seasonNumber);
    const nextWatched = { ...existing.watchedEpisodes };
    const nowIso = new Date().toISOString();
    const newEntries: DiaryEntry[] = [];

    seasonEps.forEach(ep => {
      if (!nextWatched[ep.id]) {
        nextWatched[ep.id] = {
          episodeId: ep.id,
          season: ep.season,
          number: ep.number,
          watchedAt: nowIso,
        };
        newEntries.push({
          id: `entry-${ep.id}-${Date.now()}`,
          showId,
          showName: existing.show.name,
          showPoster: existing.show.image?.medium,
          season: ep.season,
          episodeNumber: ep.number,
          episodeName: ep.name,
          watchedAt: nowIso,
          runtime: ep.runtime || existing.show.averageRuntime || 45,
        });
      }
    });

    if (newEntries.length > 0) {
      updateDiaryState([...newEntries, ...diary]);
    }

    updateLibraryState({
      ...library,
      [showId]: {
        ...existing,
        lastWatchedAt: nowIso,
        watchedEpisodes: nextWatched,
      },
    });
  }, [library, diary, updateLibraryState, updateDiaryState]);

  // Catch up to a specific episode
  const markAllPreviousWatched = useCallback((showId: number, upToEpisodeId: number) => {
    const existing = library[showId];
    if (!existing) return;

    const episodes = existing.show.episodes || [];
    const targetEp = episodes.find(e => e.id === upToEpisodeId);
    if (!targetEp) return;

    const nextWatched = { ...existing.watchedEpisodes };
    const nowIso = new Date().toISOString();
    const newEntries: DiaryEntry[] = [];

    episodes.forEach(ep => {
      if (
        ep.season < targetEp.season ||
        (ep.season === targetEp.season && ep.number <= targetEp.number)
      ) {
        if (!nextWatched[ep.id]) {
          nextWatched[ep.id] = {
            episodeId: ep.id,
            season: ep.season,
            number: ep.number,
            watchedAt: nowIso,
          };
          newEntries.push({
            id: `entry-${ep.id}-${Date.now()}`,
            showId,
            showName: existing.show.name,
            showPoster: existing.show.image?.medium,
            season: ep.season,
            episodeNumber: ep.number,
            episodeName: ep.name,
            watchedAt: nowIso,
            runtime: ep.runtime || existing.show.averageRuntime || 45,
          });
        }
      }
    });

    if (newEntries.length > 0) {
      updateDiaryState([...newEntries, ...diary]);
    }

    updateLibraryState({
      ...library,
      [showId]: {
        ...existing,
        lastWatchedAt: nowIso,
        watchedEpisodes: nextWatched,
      },
    });
  }, [library, diary, updateLibraryState, updateDiaryState]);

  // Rate a show
  const rateShow = useCallback((showId: number, rating: number) => {
    const existing = library[showId];
    if (!existing) return;
    updateLibraryState({
      ...library,
      [showId]: {
        ...existing,
        userRating: rating,
      },
    });
  }, [library, updateLibraryState]);

  // Bulk import
  const importData = useCallback((newLib: Record<number, TrackedShow>, newDiary: DiaryEntry[]) => {
    const mergedLib = { ...library, ...newLib };
    const mergedDiary = [...newDiary, ...diary];
    updateLibraryState(mergedLib);
    updateDiaryState(mergedDiary);
  }, [library, diary, updateLibraryState, updateDiaryState]);

  // Clear library
  const resetLibrary = useCallback(() => {
    updateLibraryState({});
    updateDiaryState([]);
  }, [updateLibraryState, updateDiaryState]);

  // Load demo library with top shows AND movies
  const loadDemoLibrary = useCallback(async () => {
    setIsLoading(true);
    try {
      const demoIds = [44933, 55364, 100001, 100002, 100003]; // Severance, The Bear, Dune: Part Two, Oppenheimer, Interstellar
      const items = await Promise.all(demoIds.map(id => getShowById(id)));
      const demoLib: Record<number, TrackedShow> = {};
      const demoDiary: DiaryEntry[] = [];
      const nowIso = new Date().toISOString();

      items.forEach(mediaItem => {
        if (!mediaItem) return;
        const isMovie = mediaItem.id >= 100000 || mediaItem.type === 'Movie';
        const episodes = mediaItem.episodes || [];
        const watchedEpisodes: Record<number, { episodeId: number; season: number; number: number; watchedAt: string }> = {};

        if (isMovie) {
          if (mediaItem.id === 100001) {
            // Dune: Part Two - Completed
            const ep = episodes[0];
            if (ep) {
              watchedEpisodes[ep.id] = {
                episodeId: ep.id,
                season: 1,
                number: 1,
                watchedAt: nowIso,
              };
              demoDiary.push({
                id: `demo-movie-${ep.id}`,
                showId: mediaItem.id,
                showName: mediaItem.name,
                showPoster: mediaItem.image?.medium,
                season: 1,
                episodeNumber: 1,
                episodeName: 'Feature Film',
                watchedAt: nowIso,
                runtime: mediaItem.runtime || 166,
              });
            }
            demoLib[mediaItem.id] = {
              show: mediaItem,
              status: 'completed',
              mediaType: 'movie',
              addedAt: nowIso,
              lastWatchedAt: nowIso,
              watchedEpisodes,
            };
          } else if (mediaItem.id === 100002) {
            // Oppenheimer - Watching (Ready to watch now!)
            demoLib[mediaItem.id] = {
              show: mediaItem,
              status: 'watching',
              mediaType: 'movie',
              addedAt: nowIso,
              watchedEpisodes: {},
            };
          } else {
            // Interstellar - Plan to Watch
            demoLib[mediaItem.id] = {
              show: mediaItem,
              status: 'plan_to_watch',
              mediaType: 'movie',
              addedAt: nowIso,
              watchedEpisodes: {},
            };
          }
          return;
        }

        // TV Shows:
        let watchCount = 4; // Severance S1E5 ready
        if (mediaItem.id === 55364) watchCount = 8; // The Bear S1 completed, S2E1 ready

        episodes.slice(0, watchCount).forEach(ep => {
          watchedEpisodes[ep.id] = {
            episodeId: ep.id,
            season: ep.season,
            number: ep.number,
            watchedAt: nowIso,
          };
          demoDiary.push({
            id: `demo-${ep.id}`,
            showId: mediaItem.id,
            showName: mediaItem.name,
            showPoster: mediaItem.image?.medium,
            season: ep.season,
            episodeNumber: ep.number,
            episodeName: ep.name,
            watchedAt: nowIso,
            runtime: ep.runtime || mediaItem.averageRuntime || 50,
          });
        });

        demoLib[mediaItem.id] = {
          show: mediaItem,
          status: 'watching',
          mediaType: 'show',
          addedAt: nowIso,
          lastWatchedAt: nowIso,
          watchedEpisodes,
        };
      });

      updateLibraryState(demoLib);
      updateDiaryState(demoDiary);
    } catch (err) {
      console.error('Failed to load demo library:', err);
    } finally {
      setIsLoading(false);
    }
  }, [updateLibraryState, updateDiaryState]);

  return (
    <AppContext.Provider
      value={{
        library,
        diary,
        settings,
        mediaTypeFilter,
        setMediaTypeFilter,
        activeTab,
        selectedShowId,
        isSettingsOpen,
        isLoading,
        readyNowItems,
        upcomingItems,
        tonightItems,
        stats,
        setActiveTab,
        setSelectedShowId,
        setIsSettingsOpen,
        updateSettings,
        addShow,
        removeShow,
        updateShowStatus,
        toggleEpisodeWatched,
        markSeasonWatched,
        markAllPreviousWatched,
        rateShow,
        importData,
        resetLibrary,
        loadDemoLibrary,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
