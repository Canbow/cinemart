import React from 'react';
import { useApp } from '../../context/AppContext';
import { UpcomingItem } from '../../types';
import { formatAirDate, stripHtml } from '../../services/api';
import { Calendar, Clock, Tv, ArrowRight, Sparkles } from 'lucide-react';

export const UpcomingView: React.FC = () => {
  const { upcomingItems, tonightItems, setSelectedShowId, setActiveTab } = useApp();

  // Group items into Tonight, Tomorrow, This Week, Later
  const now = new Date();
  const todayDateStr = now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const tomorrowDateStr = tomorrow.toDateString();

  const groups: { title: string; items: UpcomingItem[]; badge?: string }[] = [];

  const tonightList = upcomingItems.filter(
    item => item.airDateObj.toDateString() === todayDateStr
  );
  const tomorrowList = upcomingItems.filter(
    item => item.airDateObj.toDateString() === tomorrowDateStr
  );
  const thisWeekList = upcomingItems.filter(item => {
    const diffDays = Math.round(
      (item.airDateObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    return (
      diffDays > 1 &&
      diffDays <= 7 &&
      item.airDateObj.toDateString() !== todayDateStr &&
      item.airDateObj.toDateString() !== tomorrowDateStr
    );
  });
  const laterList = upcomingItems.filter(item => {
    const diffDays = Math.round(
      (item.airDateObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diffDays > 7;
  });

  if (tonightList.length > 0) {
    groups.push({ title: 'Tonight', items: tonightList, badge: 'Live Today' });
  }
  if (tomorrowList.length > 0) {
    groups.push({ title: 'Tomorrow', items: tomorrowList });
  }
  if (thisWeekList.length > 0) {
    groups.push({ title: 'This Week', items: thisWeekList });
  }
  if (laterList.length > 0) {
    groups.push({ title: 'Later', items: laterList });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white dark:text-white text-neutral-900">
          Upcoming Schedule
        </h1>
        <p className="text-sm sm:text-base text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-1">
          Air dates and release countdowns for the shows in your library.
        </p>
      </div>

      {/* Tonight Spotlight if any */}
      {tonightItems.length > 0 && (
        <div className="relative overflow-hidden rounded-3xl border border-ios-yellow/30 bg-gradient-to-br from-ios-yellow/15 via-neutral-900/80 to-neutral-900/90 p-6 sm:p-8 mb-10 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-2.5 w-2.5 rounded-full bg-ios-yellow animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-ios-yellow">
              Airing Tonight
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tonightItems.map(item => {
              const { trackedShow, episode, timeUntilAir } = item;
              const network =
                trackedShow.show.webChannel?.name || trackedShow.show.network?.name;
              return (
                <div
                  key={`${trackedShow.show.id}-${episode.id}`}
                  onClick={() => setSelectedShowId(trackedShow.show.id)}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-neutral-900/80 dark:bg-neutral-900/80 bg-white/80 border border-white/10 dark:border-white/10 border-black/10 hover:border-ios-yellow/50 transition-all cursor-pointer group"
                >
                  <img
                    src={trackedShow.show.image?.medium || ''}
                    alt={trackedShow.show.name}
                    className="w-14 h-20 rounded-xl object-cover shadow-md shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-ios-yellow bg-ios-yellow/15 px-2 py-0.5 rounded-md">
                        {timeUntilAir}
                      </span>
                      {network && (
                        <span className="text-xs text-neutral-400 truncate">
                          {network}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white dark:text-white text-neutral-900 group-hover:text-ios-yellow transition-colors truncate mt-1">
                      {trackedShow.show.name}
                    </h3>
                    <p className="text-xs font-medium text-neutral-300 dark:text-neutral-300 text-neutral-600 truncate">
                      S{String(episode.season).padStart(2, '0')}E{String(episode.number).padStart(2, '0')} · {episode.name}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-neutral-500 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grouped Timeline */}
      {upcomingItems.length === 0 ? (
        <div className="rounded-3xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-white/70 p-8 sm:p-12 text-center max-w-lg mx-auto my-6">
          <div className="w-14 h-14 rounded-2xl bg-neutral-800 flex items-center justify-center mx-auto mb-4 text-neutral-400">
            <Calendar className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-white dark:text-white text-neutral-900">
            No upcoming releases scheduled
          </h2>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-2">
            Shows in your library either don't have future air dates announced yet, or have concluded.
          </p>
          <button
            onClick={() => setActiveTab('search')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ios-blue hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
          >
            <span>Search Shows to Follow</span>
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {groups.map(group => (
            <div key={group.title}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-lg font-bold text-white dark:text-white text-neutral-900">
                  {group.title}
                </h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 text-neutral-400 font-semibold">
                  {group.items.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.items.map(item => {
                  const { trackedShow, episode, timeUntilAir } = item;
                  const network =
                    trackedShow.show.webChannel?.name || trackedShow.show.network?.name;
                  const still =
                    episode.image?.medium || trackedShow.show.image?.medium;

                  return (
                    <div
                      key={`${trackedShow.show.id}-${episode.id}`}
                      onClick={() => setSelectedShowId(trackedShow.show.id)}
                      className="flex gap-4 p-3.5 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white hover:border-white/20 transition-all cursor-pointer group shadow-sm"
                    >
                      <img
                        src={still || ''}
                        alt={episode.name}
                        className="w-20 h-24 rounded-xl object-cover bg-neutral-800 shrink-0"
                        loading="lazy"
                      />

                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-ios-blue">
                              {timeUntilAir}
                            </span>
                            {network && (
                              <span className="text-[11px] text-neutral-400 truncate">
                                {network}
                              </span>
                            )}
                          </div>
                          <h3 className="font-bold text-sm text-white dark:text-white text-neutral-900 group-hover:text-ios-blue transition-colors truncate mt-1">
                            {trackedShow.show.name}
                          </h3>
                          <p className="text-xs font-medium text-neutral-400 dark:text-neutral-400 text-neutral-600 truncate mt-0.5">
                            S{String(episode.season).padStart(2, '0')}E{String(episode.number).padStart(2, '0')} · {episode.name}
                          </p>
                        </div>

                        <div className="text-[11px] text-neutral-500 font-medium">
                          {formatAirDate(episode.airdate, episode.airtime)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
