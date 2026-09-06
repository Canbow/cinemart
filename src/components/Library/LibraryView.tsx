import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { WatchStatus, TrackedShow } from '../../types';
import {
  Layers,
  Search,
  Grid,
  List as ListIcon,
  CheckCircle2,
  Clock,
  Trash2,
  MoreVertical,
  Plus,
} from 'lucide-react';

export const LibraryView: React.FC = () => {
  const { library, updateShowStatus, removeShow, setSelectedShowId, setActiveTab, mediaTypeFilter, setMediaTypeFilter } = useApp();
  const [selectedStatus, setSelectedStatus] = useState<WatchStatus | 'all'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'progress'>('recent');

  const showList = Object.values(library);

  const statusCounts = useMemo(() => {
    return {
      all: showList.length,
      watching: showList.filter(s => s.status === 'watching').length,
      plan_to_watch: showList.filter(s => s.status === 'plan_to_watch').length,
      completed: showList.filter(s => s.status === 'completed').length,
      on_hold: showList.filter(s => s.status === 'on_hold' || s.status === 'dropped').length,
    };
  }, [showList]);

  const filteredShows = useMemo(() => {
    let result = showList;

    // Filter by mediaType
    if (mediaTypeFilter === 'show') {
      result = result.filter(s => s.mediaType !== 'movie' && s.show.type !== 'Movie');
    } else if (mediaTypeFilter === 'movie') {
      result = result.filter(s => s.mediaType === 'movie' || s.show.type === 'Movie');
    }

    if (selectedStatus !== 'all') {
      if (selectedStatus === 'on_hold') {
        result = result.filter(s => s.status === 'on_hold' || s.status === 'dropped');
      } else {
        result = result.filter(s => s.status === selectedStatus);
      }
    }

    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      result = result.filter(s => s.show.name.toLowerCase().includes(q));
    }

    // Sort
    return [...result].sort((a, b) => {
      if (sortBy === 'title') {
        return a.show.name.localeCompare(b.show.name);
      } else if (sortBy === 'progress') {
        const totalA = a.show.episodes?.length || 1;
        const totalB = b.show.episodes?.length || 1;
        const progA = Object.keys(a.watchedEpisodes).length / totalA;
        const progB = Object.keys(b.watchedEpisodes).length / totalB;
        return progB - progA;
      } else {
        // default recent
        const dateA = a.lastWatchedAt || a.addedAt;
        const dateB = b.lastWatchedAt || b.addedAt;
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      }
    });
  }, [showList, selectedStatus, searchFilter, sortBy, mediaTypeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white dark:text-white text-neutral-900">
            Library
          </h1>
          <p className="text-sm sm:text-base text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-1">
            All your saved TV shows and movies in one place.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('search')}
          className="self-start md:self-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ios-blue text-white hover:bg-blue-600 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add More Shows</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10 dark:border-white/10 border-black/10 mb-6">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {(
            [
              { id: 'all', label: 'All', count: statusCounts.all },
              { id: 'watching', label: 'Watching', count: statusCounts.watching },
              { id: 'plan_to_watch', label: 'Watchlist', count: statusCounts.plan_to_watch },
              { id: 'completed', label: 'Completed', count: statusCounts.completed },
              { id: 'on_hold', label: 'On Hold', count: statusCounts.on_hold },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedStatus === tab.id
                  ? 'bg-neutral-800 dark:bg-neutral-800 bg-neutral-900 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-[11px] opacity-70">({tab.count})</span>
            </button>
          ))}
        </div>

        {/* View mode & Search input */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              placeholder="Filter library..."
              className="w-full bg-neutral-900/60 dark:bg-neutral-900/60 bg-white border border-white/10 dark:border-white/10 border-black/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white dark:text-white text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:border-ios-blue"
            />
          </div>

          {/* Grid / List toggle */}
          <div className="flex items-center bg-neutral-900/60 dark:bg-neutral-900/60 bg-neutral-200/60 rounded-xl p-0.5 border border-white/5 dark:border-white/5 border-black/5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'grid' ? 'bg-neutral-800 dark:bg-neutral-800 bg-white text-white dark:text-white text-neutral-900 shadow-sm' : 'text-neutral-400'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'list' ? 'bg-neutral-800 dark:bg-neutral-800 bg-white text-white dark:text-white text-neutral-900 shadow-sm' : 'text-neutral-400'
              }`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Shows Collection */}
      {filteredShows.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-neutral-400 text-sm">
            {searchFilter ? 'No shows match your filter.' : 'No shows in this section yet.'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Poster Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {filteredShows.map(trackedShow => {
            const { show, watchedEpisodes, status } = trackedShow;
            const isMovie = trackedShow.mediaType === 'movie' || show.type === 'Movie';
            const totalEpisodes = show.episodes?.filter(e => e.season > 0).length || (isMovie ? 1 : 0);
            const watchedCount = Object.keys(watchedEpisodes).length;
            const progressPercent = totalEpisodes > 0 ? Math.round((watchedCount / totalEpisodes) * 100) : 0;
            const posterSrc = show.image?.medium || show.image?.original;

            return (
              <div
                key={show.id}
                onClick={() => setSelectedShowId(show.id)}
                className="group relative flex flex-col cursor-pointer"
              >
                {/* Poster Frame */}
                <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-neutral-800 border border-white/10 dark:border-white/10 border-black/10 shadow-sm group-hover:shadow-xl group-hover:border-white/30 transition-all duration-300">
                  {posterSrc ? (
                    <img
                      src={posterSrc}
                      alt={show.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-4 text-center text-xs text-neutral-500">
                      {show.name}
                    </div>
                  )}

                  {/* Movie vs TV badge */}
                  {isMovie ? (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-purple-600/90 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm">
                      Movie
                    </div>
                  ) : show.rating?.average ? (
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-bold text-ios-yellow">
                      ★ {show.rating.average}
                    </div>
                  ) : null}

                  {/* Status badge */}
                  {status === 'completed' && (
                    <div className="absolute top-2 right-2 p-1 rounded-full bg-ios-green text-white shadow-md">
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5px]" />
                    </div>
                  )}

                  {/* Progress bar overlay at bottom */}
                  {totalEpisodes > 0 && (
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-black/60">
                      <div
                        className={`h-full ${isMovie ? 'bg-purple-500' : 'bg-ios-blue'}`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Show Title & Stats */}
                <div className="mt-2">
                  <h3 className="font-bold text-xs sm:text-sm text-white dark:text-white text-neutral-900 truncate group-hover:text-ios-blue transition-colors">
                    {show.name}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] text-neutral-400 mt-0.5 font-medium">
                    <span>
                      {isMovie
                        ? (watchedCount > 0 ? 'Watched' : 'Ready to Watch')
                        : `${watchedCount}/${totalEpisodes} watched`}
                    </span>
                    <span>
                      {isMovie
                        ? (show.runtime ? `${Math.floor(show.runtime / 60)}h ${show.runtime % 60}m` : 'Film')
                        : `${progressPercent}%`}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Detailed List View */
        <div className="space-y-3">
          {filteredShows.map(trackedShow => {
            const { show, watchedEpisodes, status } = trackedShow;
            const isMovie = trackedShow.mediaType === 'movie' || show.type === 'Movie';
            const totalEpisodes = show.episodes?.filter(e => e.season > 0).length || (isMovie ? 1 : 0);
            const watchedCount = Object.keys(watchedEpisodes).length;
            const progressPercent = totalEpisodes > 0 ? Math.round((watchedCount / totalEpisodes) * 100) : 0;
            const network = show.webChannel?.name || show.network?.name;

            return (
              <div
                key={show.id}
                onClick={() => setSelectedShowId(show.id)}
                className="flex items-center gap-4 p-3 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white hover:border-white/20 transition-all cursor-pointer group shadow-sm"
              >
                <img
                  src={show.image?.medium || ''}
                  alt={show.name}
                  className="w-12 h-16 rounded-xl object-cover bg-neutral-800 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-md ${
                        isMovie ? 'bg-purple-600/20 text-purple-400' : 'bg-ios-blue/20 text-ios-blue'
                      }`}
                    >
                      {isMovie ? 'Movie' : 'TV'}
                    </span>
                    <h3 className="font-bold text-sm text-white dark:text-white text-neutral-900 group-hover:text-ios-blue transition-colors truncate">
                      {show.name}
                    </h3>
                    {network && (
                      <span className="text-[11px] text-neutral-400 truncate">
                        • {network}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="w-32 h-1.5 bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 rounded-full overflow-hidden shrink-0">
                      <div
                        className={`h-full rounded-full ${isMovie ? 'bg-purple-500' : 'bg-ios-blue'}`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span className="text-xs text-neutral-400 font-medium">
                      {isMovie
                        ? (watchedCount > 0 ? 'Watched' : 'Ready to watch')
                        : `${watchedCount} of ${totalEpisodes} episodes (${progressPercent}%)`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={status}
                    onClick={e => e.stopPropagation()}
                    onChange={e => updateShowStatus(show.id, e.target.value as WatchStatus)}
                    className="bg-neutral-800 dark:bg-neutral-800 bg-neutral-100 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-white/10 text-white dark:text-white text-neutral-800 focus:outline-none cursor-pointer"
                  >
                    <option value="watching">Watching</option>
                    <option value="plan_to_watch">Watchlist</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                    <option value="dropped">Dropped</option>
                  </select>

                  <button
                    onClick={e => {
                      e.stopPropagation();
                      if (confirm(`Remove "${show.name}" from your library?`)) {
                        removeShow(show.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-neutral-500 hover:text-ios-red hover:bg-white/5 transition-colors"
                    title="Remove from library"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
