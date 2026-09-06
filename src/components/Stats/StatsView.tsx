import React from 'react';
import { useApp } from '../../context/AppContext';
import { Clock, Tv, CheckCircle2, Flame, BookOpen, Star } from 'lucide-react';

export const StatsView: React.FC = () => {
  const { stats, diary, setSelectedShowId } = useApp();
  const [showSortBy, setShowSortBy] = React.useState<'time' | 'episodes' | 'percent' | 'name'>('time');

  const sortedShows = React.useMemo(() => {
    const list = [...(stats.showWatchStats || [])];
    if (showSortBy === 'episodes') {
      return list.sort((a, b) => b.episodesWatched - a.episodesWatched);
    } else if (showSortBy === 'percent') {
      return list.sort((a, b) => b.percentWatched - a.percentWatched);
    } else if (showSortBy === 'name') {
      return list.sort((a, b) => a.showName.localeCompare(b.showName));
    } else {
      // default 'time'
      return list.sort((a, b) => b.totalMinutesWatched - a.totalMinutesWatched);
    }
  }, [stats.showWatchStats, showSortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white dark:text-white text-neutral-900">
          Stats & Diary
        </h1>
        <p className="text-sm sm:text-base text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-1">
          Your personal watch time statistics and chronological history.
        </p>
      </div>

      {/* Hero Watch Time Counter */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 dark:border-white/10 border-black/10 bg-gradient-to-br from-neutral-900 via-neutral-900 to-neutral-950 dark:from-neutral-900 dark:via-neutral-900 dark:to-neutral-950 bg-white p-6 sm:p-10 mb-8 shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-ios-blue" />
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Total Time Watched
          </span>
        </div>

        <div className="flex items-baseline gap-4 sm:gap-6 flex-wrap">
          <div>
            <span className="text-4xl sm:text-6xl font-black text-white dark:text-white text-neutral-900 tracking-tight">
              {stats.days}
            </span>
            <span className="text-sm sm:text-base font-semibold text-neutral-400 ml-1.5">
              Days
            </span>
          </div>
          <div>
            <span className="text-4xl sm:text-6xl font-black text-white dark:text-white text-neutral-900 tracking-tight">
              {stats.hours}
            </span>
            <span className="text-sm sm:text-base font-semibold text-neutral-400 ml-1.5">
              Hours
            </span>
          </div>
          <div>
            <span className="text-4xl sm:text-6xl font-black text-white dark:text-white text-neutral-900 tracking-tight">
              {stats.minutes}
            </span>
            <span className="text-sm sm:text-base font-semibold text-neutral-400 ml-1.5">
              Mins
            </span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-neutral-400 mt-4">
          Calculated accurately from exact episode runtimes across your watch history.
        </p>
      </div>

      {/* Quick Counters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 mb-10">
        <div className="p-5 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white shadow-sm">
          <div className="flex items-center gap-2 text-ios-blue mb-2">
            <Tv className="w-4 h-4" />
            <span className="text-xs font-semibold text-neutral-400">Episodes Watched</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white dark:text-white text-neutral-900">
            {stats.totalEpisodesWatched}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white shadow-sm">
          <div className="flex items-center gap-2 text-ios-green mb-2">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-xs font-semibold text-neutral-400">Shows Completed</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white dark:text-white text-neutral-900">
            {stats.totalShowsCompleted}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white shadow-sm col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2 text-ios-yellow mb-2">
            <Flame className="w-4 h-4" />
            <span className="text-xs font-semibold text-neutral-400">Active Shows</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white dark:text-white text-neutral-900">
            {stats.totalShowsTracking}
          </div>
        </div>
      </div>

      {/* Genre Distribution */}
      {stats.genreBreakdown.length > 0 && (
        <div className="p-6 rounded-3xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white shadow-sm mb-10">
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400 mb-4">
            Top Genres
          </h2>

          <div className="space-y-3">
            {stats.genreBreakdown.map(item => (
              <div key={item.genre}>
                <div className="flex items-center justify-between text-xs font-semibold text-white dark:text-white text-neutral-800 mb-1">
                  <span>{item.genre}</span>
                  <span className="text-neutral-400">{item.count} shows ({item.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-ios-blue to-purple-500 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Watch Time for Individual Shows */}
      <div className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-ios-blue" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
              Watch Time by Show ({sortedShows.length})
            </h2>
          </div>

          {/* Sort pills */}
          {sortedShows.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <span className="text-xs text-neutral-500 mr-1 hidden sm:inline">Sort:</span>
              {(
                [
                  { id: 'time', label: 'Most Time' },
                  { id: 'episodes', label: 'Episodes' },
                  { id: 'percent', label: '% Complete' },
                  { id: 'name', label: 'A-Z' },
                ] as const
              ).map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setShowSortBy(opt.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    showSortBy === opt.id
                      ? 'bg-ios-blue text-white shadow-sm'
                      : 'bg-neutral-900/60 dark:bg-neutral-900/60 bg-neutral-200 text-neutral-400 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {sortedShows.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 text-sm border border-white/10 dark:border-white/10 border-black/10 rounded-2xl bg-neutral-900/30 dark:bg-neutral-900/30 bg-white">
            No shows watched yet. As you mark episodes watched in Up Next, individual watch times will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {sortedShows.map((item, idx) => {
              const isTop3 = idx < 3;
              const rankColor =
                idx === 0
                  ? 'bg-amber-400/20 text-amber-300 border-amber-400/30'
                  : idx === 1
                  ? 'bg-neutral-300/20 text-neutral-200 border-neutral-300/30'
                  : idx === 2
                  ? 'bg-amber-700/20 text-amber-500 border-amber-700/30'
                  : 'bg-neutral-800 text-neutral-400 border-white/5';

              return (
                <div
                  key={item.showId}
                  onClick={() => setSelectedShowId(item.showId)}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white hover:border-ios-blue/40 hover:bg-neutral-900/80 transition-all cursor-pointer group shadow-sm relative overflow-hidden"
                >
                  {/* Rank Badge */}
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold border shrink-0 ${rankColor}`}
                  >
                    #{idx + 1}
                  </div>

                  {/* Show Poster */}
                  {item.showPoster ? (
                    <img
                      src={item.showPoster}
                      alt={item.showName}
                      className="w-12 h-16 rounded-xl object-cover bg-neutral-800 shrink-0 shadow"
                    />
                  ) : (
                    <div className="w-12 h-16 rounded-xl bg-neutral-800 flex items-center justify-center text-xs font-bold text-neutral-500 shrink-0">
                      TV
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-sm text-white dark:text-white text-neutral-900 group-hover:text-ios-blue transition-colors truncate">
                        {item.showName}
                      </h3>
                      {/* Individual Watch Time Badge */}
                      <span className="shrink-0 px-2 py-0.5 rounded-md bg-ios-blue/15 text-ios-blue text-xs font-extrabold border border-ios-blue/25">
                        {item.formattedTime}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-1">
                      {item.network && <span>{item.network} • </span>}
                      <span>{item.episodesWatched} of {item.totalEpisodes} eps</span>
                      <span>({item.percentWatched}%)</span>
                      {item.percentOfTotalWatchTime > 0 && (
                        <span className="text-neutral-500 hidden sm:inline">
                          • {item.percentOfTotalWatchTime}% of all time
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full bg-gradient-to-r from-ios-blue to-purple-400 rounded-full transition-all duration-300"
                        style={{ width: `${item.percentWatched}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Chronological Watch Diary */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-4 h-4 text-ios-blue" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
            Watch Diary ({diary.length})
          </h2>
        </div>

        {diary.length === 0 ? (
          <div className="p-8 text-center text-neutral-400 text-sm border border-white/10 rounded-2xl">
            Your watch diary is empty. As you mark episodes watched in Up Next, they will appear here.
          </div>
        ) : (
          <div className="space-y-2.5">
            {diary.slice(0, 30).map(entry => {
              const dateStr = new Date(entry.watchedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <div
                  key={entry.id}
                  onClick={() => setSelectedShowId(entry.showId)}
                  className="flex items-center gap-3.5 p-3 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/50 dark:bg-neutral-900/50 bg-white hover:border-white/20 transition-all cursor-pointer group shadow-sm"
                >
                  {entry.showPoster ? (
                    <img
                      src={entry.showPoster}
                      alt={entry.showName}
                      className="w-10 h-14 rounded-lg object-cover bg-neutral-800 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-14 rounded-lg bg-neutral-800 flex items-center justify-center text-xs font-bold shrink-0">
                      TV
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-white dark:text-white text-neutral-900 group-hover:text-ios-blue transition-colors truncate">
                      {entry.showName}
                    </h3>
                    <p className="text-xs text-neutral-400 truncate">
                      S{String(entry.season).padStart(2, '0')}E{String(entry.episodeNumber).padStart(2, '0')} · {entry.episodeName}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-medium text-neutral-400">
                      {dateStr}
                    </div>
                    {entry.runtime && (
                      <div className="text-[11px] text-neutral-500">
                        {entry.runtime} mins
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
