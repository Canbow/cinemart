import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ReadyNowCard } from './ReadyNowCard';
import { Play, Sparkles, Plus, CheckCircle2, Tv } from 'lucide-react';

export const ReadyNowView: React.FC = () => {
  const { readyNowItems, library, setActiveTab, loadDemoLibrary, tonightItems } = useApp();
  const [filter, setFilter] = useState<'all' | 'recent'>('all');

  const showCount = Object.keys(library).length;
  const isLibraryEmpty = showCount === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white dark:text-white text-neutral-900">
              Up Next
            </h1>
            {readyNowItems.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-ios-blue/20 border border-ios-blue/30 text-ios-blue text-xs font-bold">
                {readyNowItems.length} Ready
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-1">
            Episodes ready to watch now, right where you left off.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2">
          {tonightItems.length > 0 && (
            <button
              onClick={() => setActiveTab('upcoming')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-ios-yellow/20 text-ios-yellow border border-ios-yellow/30 hover:bg-ios-yellow/30 transition-colors"
            >
              <span>{tonightItems.length} Airing Tonight</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('search')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ios-blue text-white hover:bg-blue-600 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Show</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      {isLibraryEmpty ? (
        /* Empty Library Onboarding */
        <div className="rounded-3xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-white/70 backdrop-blur-md p-8 sm:p-14 text-center max-w-2xl mx-auto my-6 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-ios-blue to-blue-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-ios-blue/30">
            <Tv className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white dark:text-white text-neutral-900">
            Never miss an episode.
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-2 max-w-md mx-auto leading-relaxed">
            CineMart keeps track of what's ready now, what's coming up, and where you left off. 100% free, private, no account required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setActiveTab('search')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-ios-blue text-white font-semibold text-sm hover:bg-blue-600 transition-all shadow-md shadow-ios-blue/20"
            >
              <Plus className="w-4 h-4" />
              <span>Search & Add Shows</span>
            </button>
            <button
              onClick={() => loadDemoLibrary()}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-neutral-800 dark:bg-neutral-800 bg-neutral-100 hover:bg-neutral-700 text-white dark:text-white text-neutral-800 font-semibold text-sm border border-white/10 dark:border-white/10 border-black/10 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-ios-yellow" />
              <span>Explore Demo Library</span>
            </button>
          </div>
        </div>
      ) : readyNowItems.length === 0 ? (
        /* Caught up state */
        <div className="rounded-3xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/40 dark:bg-neutral-900/40 bg-white/70 p-8 sm:p-12 text-center max-w-xl mx-auto my-8">
          <div className="w-14 h-14 rounded-full bg-ios-green/20 border border-ios-green/30 flex items-center justify-center mx-auto mb-4 text-ios-green">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white dark:text-white text-neutral-900">
            You're completely caught up!
          </h2>
          <p className="text-sm text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-2">
            No unwatched aired episodes in your watchlist right now. Check the Upcoming schedule to see when the next episodes air.
          </p>
          <button
            onClick={() => setActiveTab('upcoming')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-sm font-semibold border border-white/10 transition-colors"
          >
            <span>View Upcoming Schedule</span>
          </button>
        </div>
      ) : (
        /* Ready Now Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {readyNowItems.map(item => (
            <ReadyNowCard
              key={`${item.trackedShow.show.id}-${item.nextEpisode.id}`}
              item={item}
            />
          ))}
        </div>
      )}
    </div>
  );
};
