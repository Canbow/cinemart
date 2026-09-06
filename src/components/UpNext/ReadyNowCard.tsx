import React, { useState } from 'react';
import { ReadyNowItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatAirDate, stripHtml } from '../../services/api';
import { Check, Clock, Info } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReadyNowCardProps {
  item: ReadyNowItem;
}

export const ReadyNowCard: React.FC<ReadyNowCardProps> = ({ item }) => {
  const { trackedShow, nextEpisode, seasonProgress, showProgress } = item;
  const { toggleEpisodeWatched, setSelectedShowId } = useApp();
  const [isMarking, setIsMarking] = useState(false);

  const handleMarkWatched = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMarking(true);

    // Trigger subtle confetti burst
    try {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 35,
        spread: 60,
        origin: { x, y },
        colors: ['#007AFF', '#34C759', '#FFD426', '#AF52DE'],
        disableForReducedMotion: true,
      });
    } catch {
      // ignore
    }

    setTimeout(() => {
      toggleEpisodeWatched(trackedShow.show.id, nextEpisode.id);
      setIsMarking(false);
    }, 200);
  };

  const imageSrc =
    nextEpisode.image?.original ||
    nextEpisode.image?.medium ||
    trackedShow.show.image?.original ||
    trackedShow.show.image?.medium;

  const isMovie = trackedShow.mediaType === 'movie' || trackedShow.show.type === 'Movie';

  const movieRuntimeStr = trackedShow.show.runtime
    ? `${Math.floor(trackedShow.show.runtime / 60)}h ${trackedShow.show.runtime % 60 > 0 ? `${trackedShow.show.runtime % 60}m` : ''}`
    : `${nextEpisode.runtime || 120}m`;

  const networkName = trackedShow.show.network?.name || trackedShow.show.webChannel?.name;

  return (
    <div
      onClick={() => setSelectedShowId(trackedShow.show.id)}
      className="group relative flex flex-col rounded-2xl overflow-hidden border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white shadow-sm hover:shadow-xl hover:border-white/20 transition-all duration-300 cursor-pointer transform hover:-translate-y-0.5"
    >
      {/* Thumbnail Header */}
      <div className="relative aspect-video w-full overflow-hidden bg-neutral-800">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={isMovie ? trackedShow.show.name : nextEpisode.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-neutral-800 text-neutral-500 text-sm">
            {trackedShow.show.name}
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Network / Platform Pill */}
        {networkName && (
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white/90">
            {networkName}
          </div>
        )}

        {/* Season & Episode Badge OR Movie Badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          {isMovie ? (
            <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow-md uppercase tracking-wider">
              Movie
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-ios-blue text-white text-xs font-bold shadow-md">
              S{String(nextEpisode.season).padStart(2, '0')} · E{String(nextEpisode.number).padStart(2, '0')}
            </span>
          )}

          <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[11px] font-medium text-white/80">
            <Clock className="w-3 h-3" />
            {isMovie ? movieRuntimeStr : `${nextEpisode.runtime || 45}m`}
          </span>
        </div>

        {/* Quick Checkmark Button */}
        <button
          onClick={handleMarkWatched}
          disabled={isMarking}
          className={`absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 transform ${
            isMarking
              ? 'bg-ios-green scale-110 text-white'
              : 'bg-white/90 hover:bg-ios-green hover:text-white text-neutral-900 active:scale-95'
          }`}
          title={isMovie ? "Mark movie as watched" : "Mark this episode as watched"}
        >
          <Check className={`w-5 h-5 stroke-[2.5px] ${isMarking ? 'scale-125' : ''} transition-transform`} />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Show Title & Info */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-base text-white dark:text-white text-neutral-900 group-hover:text-ios-blue transition-colors line-clamp-1">
              {trackedShow.show.name}
            </h3>
            <span className="text-xs text-neutral-400 shrink-0 font-medium">
              {isMovie && trackedShow.show.premiered
                ? trackedShow.show.premiered.split('-')[0]
                : formatAirDate(nextEpisode.airdate, nextEpisode.airtime)}
            </span>
          </div>

          {/* Episode Title or Movie Director */}
          <p className="text-sm font-medium text-neutral-300 dark:text-neutral-300 text-neutral-700 mt-1 line-clamp-1">
            {isMovie ? (trackedShow.show.director ? `Directed by ${trackedShow.show.director}` : 'Feature Film') : nextEpisode.name}
          </p>

          {/* Summary */}
          {(trackedShow.show.summary || nextEpisode.summary) && (
            <p className="text-xs text-neutral-400 dark:text-neutral-400 text-neutral-500 mt-1.5 line-clamp-2 leading-relaxed">
              {stripHtml(isMovie ? trackedShow.show.summary : nextEpisode.summary)}
            </p>
          )}
        </div>

        {/* Progress Bar & Details */}
        <div className="mt-4 pt-3 border-t border-white/5 dark:border-white/5 border-black/5">
          {isMovie ? (
            <div className="flex items-center justify-between text-xs text-neutral-400 font-medium">
              <span className="text-purple-400 font-semibold">Feature Film</span>
              <span>Ready to Watch</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5 font-medium">
                <span>Season {nextEpisode.season}</span>
                <span>{seasonProgress.watched} of {seasonProgress.total} watched ({seasonProgress.percent}%)</span>
              </div>
              
              {/* Progress track */}
              <div className="w-full h-1.5 bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-ios-blue to-blue-400 rounded-full transition-all duration-300"
                  style={{ width: `${seasonProgress.percent}%` }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
