export type WatchStatus = 'watching' | 'plan_to_watch' | 'completed' | 'on_hold' | 'dropped';

export type MediaType = 'show' | 'movie';

export interface Episode {
  id: number;
  season: number;
  number: number;
  name: string;
  airdate: string;       // e.g. "2024-03-01"
  airtime: string;       // e.g. "21:00"
  airstamp?: string;     // ISO 8601 string
  runtime?: number;      // in minutes
  image?: {
    medium: string;
    original: string;
  } | null;
  summary?: string;
  rating?: {
    average: number | null;
  };
}

export interface Season {
  number: number;
  name?: string;
  episodeOrder?: number;
  premiereDate?: string;
  endDate?: string;
  image?: {
    medium: string;
    original: string;
  } | null;
  episodes: Episode[];
}

export interface CastMember {
  person: {
    id: number;
    name: string;
    image?: {
      medium: string;
      original: string;
    } | null;
  };
  character: {
    name: string;
  };
}

export interface Show {
  id: number;
  name: string;
  type: string;
  language: string;
  genres: string[];
  status: string;        // 'Running' | 'Ended' | 'In Development' | etc.
  runtime?: number | null;
  averageRuntime?: number | null;
  premiered?: string | null;
  ended?: string | null;
  officialSite?: string | null;
  schedule?: {
    time: string;
    days: string[];
  };
  rating?: {
    average: number | null;
  };
  network?: {
    name: string;
    country?: { name: string; code: string };
  } | null;
  webChannel?: {
    name: string;
    officialSite?: string | null;
  } | null;
  externals?: {
    imdb?: string | null;
    thetvdb?: number | null;
  };
  image?: {
    medium: string;
    original: string;
  } | null;
  summary?: string;
  episodes?: Episode[];
  mediaType?: MediaType;
  director?: string;
  backdropImage?: string;
}

export interface WatchedEpisodeRecord {
  episodeId: number;
  season: number;
  number: number;
  watchedAt: string; // ISO 8601
  rating?: number;   // 1 to 5 stars
  notes?: string;
}

export interface TrackedShow {
  show: Show;
  status: WatchStatus;
  mediaType: MediaType;
  addedAt: string;
  lastWatchedAt?: string;
  watchedEpisodes: Record<number, WatchedEpisodeRecord>; // key is episodeId
  userRating?: number; // overall rating 1 to 5
  notes?: string;
}

export interface ReadyNowItem {
  trackedShow: TrackedShow;
  nextEpisode: Episode;
  seasonProgress: {
    watched: number;
    total: number;
    percent: number;
  };
  showProgress: {
    watched: number;
    total: number;
    percent: number;
  };
}

export interface UpcomingItem {
  trackedShow: TrackedShow;
  episode: Episode;
  airDateObj: Date;
  isTonight: boolean;
  timeUntilAir: string; // e.g. "in 5 hours" or "tomorrow"
}

export interface DiaryEntry {
  id: string;
  showId: number;
  showName: string;
  showPoster?: string;
  season: number;
  episodeNumber: number;
  episodeName: string;
  watchedAt: string;
  rating?: number;
  runtime: number;
}

export interface ShowWatchStats {
  showId: number;
  showName: string;
  showPoster?: string;
  network?: string;
  status: WatchStatus;
  episodesWatched: number;
  totalEpisodes: number;
  percentWatched: number;
  totalMinutesWatched: number;
  days: number;
  hours: number;
  minutes: number;
  formattedTime: string;
  percentOfTotalWatchTime: number;
}

export interface UserStats {
  totalEpisodesWatched: number;
  totalTimeMinutes: number;
  totalShowsTracking: number;
  totalShowsCompleted: number;
  days: number;
  hours: number;
  minutes: number;
  genreBreakdown: { genre: string; count: number; percentage: number }[];
  showWatchStats: ShowWatchStats[];
}

export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  accentColor: 'blue' | 'yellow' | 'purple' | 'green';
  compactMode: boolean;
  includeSpecials: boolean;
  tmdbApiKey?: string;
}
