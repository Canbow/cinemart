import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Show, Episode, CastMember, WatchStatus } from '../../types';
import { getShowById, getShowCast, stripHtml, formatAirDate } from '../../services/api';
import {
  X,
  Check,
  Calendar,
  Clock,
  ExternalLink,
  Plus,
  CheckCircle2,
  Trash2,
  CheckCheck,
  Star,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const ShowDetailModal: React.FC = () => {
  const {
    selectedShowId,
    setSelectedShowId,
    library,
    addShow,
    removeShow,
    updateShowStatus,
    toggleEpisodeWatched,
    markSeasonWatched,
    markAllPreviousWatched,
    rateShow,
  } = useApp();

  const [show, setShow] = useState<Show | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [activeSeason, setActiveSeason] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const trackedShow = selectedShowId ? library[selectedShowId] : undefined;
  const isTracked = !!trackedShow;

  // Fetch show details & cast when modal opens
  useEffect(() => {
    if (!selectedShowId) {
      setShow(null);
      setCast([]);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    async function load() {
      try {
        // If already in library, use cached data while fetching cast
        if (trackedShow) {
          setShow(trackedShow.show);
          const castData = await getShowCast(selectedShowId!);
          if (isMounted) setCast(castData);
        } else {
          const [showData, castData] = await Promise.all([
            getShowById(selectedShowId!),
            getShowCast(selectedShowId!),
          ]);
          if (isMounted) {
            setShow(showData);
            setCast(castData);
          }
        }
      } catch (err) {
        console.error('Error loading show details:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [selectedShowId, trackedShow]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedShowId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSelectedShowId]);

  if (!selectedShowId) return null;

  const episodes = show?.episodes || [];
  const regularEpisodes = episodes.filter(e => e.season > 0);

  // Group into seasons
  const seasonNumbers = Array.from(new Set(regularEpisodes.map(e => e.season))).sort((a, b) => a - b);
  const currentSeasonEpisodes = regularEpisodes.filter(e => e.season === activeSeason);

  // Season progress
  const watchedMap = trackedShow?.watchedEpisodes || {};
  const seasonWatchedCount = currentSeasonEpisodes.filter(e => watchedMap[e.id]).length;
  const isSeasonAllWatched = currentSeasonEpisodes.length > 0 && seasonWatchedCount === currentSeasonEpisodes.length;

  // Overall show progress
  const totalWatched = Object.keys(watchedMap).length;
  const totalRegular = regularEpisodes.length;
  const overallPercent = totalRegular > 0 ? Math.round((totalWatched / totalRegular) * 100) : 0;

  const backdropSrc = show?.image?.original || show?.image?.medium;
  const network = show?.webChannel?.name || show?.network?.name;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto bg-black/80 backdrop-blur-md transition-opacity">
      {/* Backdrop click to close */}
      <div
        className="fixed inset-0"
        onClick={() => setSelectedShowId(null)}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-4xl bg-neutral-950 dark:bg-neutral-950 bg-white border border-white/10 dark:border-white/10 border-black/10 rounded-none sm:rounded-3xl shadow-2xl overflow-hidden z-10 my-auto max-h-screen sm:max-h-[90vh] flex flex-col">
        
        {/* Sticky Close Button */}
        <button
          onClick={() => setSelectedShowId(null)}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 backdrop-blur-md text-white/80 hover:text-white hover:bg-black/80 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto flex-1">
          {isLoading && !show ? (
            <div className="py-24 text-center text-neutral-400">Loading details…</div>
          ) : show ? (
            <div>
              {/* Hero Banner Header */}
              <div className="relative aspect-[21/9] sm:aspect-[3/1] w-full overflow-hidden bg-neutral-900">
                {backdropSrc && (
                  <img
                    src={backdropSrc}
                    alt={show.name}
                    className="w-full h-full object-cover object-top opacity-60"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-transparent" />

                {/* Badges on hero */}
                <div className="absolute bottom-4 left-4 sm:left-6 flex items-center gap-2 flex-wrap">
                  {network && (
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-xs font-semibold text-white">
                      {network}
                    </span>
                  )}
                  {show.status && (
                    <span className="px-2.5 py-1 rounded-full bg-neutral-800/80 backdrop-blur-md text-xs font-medium text-neutral-300">
                      {show.status}
                    </span>
                  )}
                  {show.premiered && (
                    <span className="px-2.5 py-1 rounded-full bg-neutral-800/80 backdrop-blur-md text-xs font-medium text-neutral-300">
                      {show.premiered.split('-')[0]}
                    </span>
                  )}
                </div>
              </div>

              {/* Show Header & Quick Actions */}
              <div className="p-4 sm:p-6 sm:pt-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 dark:border-white/10 border-black/10">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white dark:text-white text-neutral-900 tracking-tight">
                      {show.name}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1 flex-wrap font-medium">
                      {show.genres.join(' • ')}
                      {show.averageRuntime && <span>• {show.averageRuntime}m / episode</span>}
                      {show.externals?.imdb && (
                        <a
                          href={`https://www.imdb.com/title/${show.externals.imdb}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-ios-yellow hover:underline"
                        >
                          IMDb <ExternalLink className="w-3 h-3 ml-0.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Status controls */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {isTracked ? (
                      <>
                        <select
                          value={trackedShow.status}
                          onChange={e => updateShowStatus(show.id, e.target.value as WatchStatus)}
                          className="bg-neutral-900 dark:bg-neutral-900 bg-neutral-100 text-xs font-semibold px-3 py-2 rounded-xl border border-white/10 dark:border-white/10 border-black/10 text-white dark:text-white text-neutral-800 focus:outline-none"
                        >
                          <option value="watching">Watching</option>
                          <option value="plan_to_watch">Plan to Watch</option>
                          <option value="completed">Completed</option>
                          <option value="on_hold">On Hold</option>
                          <option value="dropped">Dropped</option>
                        </select>

                        <button
                          onClick={() => {
                            if (confirm(`Remove "${show.name}" from your library?`)) {
                              removeShow(show.id);
                            }
                          }}
                          className="p-2 rounded-xl text-neutral-400 hover:text-ios-red hover:bg-white/5 transition-colors"
                          title="Remove show"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => addShow(show, 'watching', 'start')}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-ios-blue text-white text-xs font-bold hover:bg-blue-600 transition-colors shadow-md shadow-ios-blue/20"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add to Library</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Overall Progress if tracked */}
                {isTracked && totalRegular > 0 && (
                  <div className="py-4 border-b border-white/10 dark:border-white/10 border-black/10">
                    <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5 font-medium">
                      <span>Overall Series Progress</span>
                      <span>{totalWatched} of {totalRegular} episodes watched ({overallPercent}%)</span>
                    </div>
                    <div className="w-full h-2 bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-ios-blue to-blue-400 rounded-full transition-all duration-300"
                        style={{ width: `${overallPercent}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Synopsis */}
                {show.summary && (
                  <div className="py-4 border-b border-white/10 dark:border-white/10 border-black/10 text-sm text-neutral-300 dark:text-neutral-300 text-neutral-600 leading-relaxed">
                    {stripHtml(show.summary)}
                  </div>
                )}

                {/* Cast strip */}
                {cast.length > 0 && (
                  <div className="py-4 border-b border-white/10 dark:border-white/10 border-black/10">
                    <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                      Cast
                    </h3>
                    <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
                      {cast.slice(0, 10).map(member => (
                        <div key={member.person.id} className="flex items-center gap-2.5 shrink-0 pr-3">
                          {member.person.image?.medium ? (
                            <img
                              src={member.person.image.medium}
                              alt={member.person.name}
                              className="w-10 h-10 rounded-full object-cover bg-neutral-800"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-neutral-400">
                              {member.person.name.charAt(0)}
                            </div>
                          )}
                          <div className="text-left">
                            <p className="text-xs font-semibold text-white dark:text-white text-neutral-900 leading-tight">
                              {member.person.name}
                            </p>
                            <p className="text-[11px] text-neutral-400 leading-tight">
                              {member.character.name}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Movie View or TV Seasons & Episodes Section */}
                {show.mediaType === 'movie' || show.type === 'Movie' ? (
                  <div className="pt-6">
                    <div className="p-5 rounded-2xl border border-white/10 dark:border-white/10 border-black/10 bg-neutral-900/60 dark:bg-neutral-900/60 bg-white">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-purple-600 text-white text-xs font-bold uppercase tracking-wider">
                              Feature Film
                            </span>
                            <span className="text-xs text-neutral-400 font-medium">
                              {show.runtime ? `${Math.floor(show.runtime / 60)}h ${show.runtime % 60}m` : '120m'}
                            </span>
                          </div>
                          {show.director && (
                            <p className="text-sm font-semibold text-white dark:text-white text-neutral-900 mt-2">
                              Directed by {show.director}
                            </p>
                          )}
                        </div>

                        {/* Watch toggle for movie */}
                        <div className="flex items-center gap-3">
                          {isTracked ? (
                            <button
                              onClick={() => {
                                const epId = show.episodes?.[0]?.id || show.id * 10;
                                toggleEpisodeWatched(show.id, epId);
                              }}
                              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md ${
                                totalWatched > 0
                                  ? 'bg-ios-green text-white hover:bg-green-600'
                                  : 'bg-ios-blue text-white hover:bg-blue-600'
                              }`}
                            >
                              <Check className="w-4 h-4 stroke-[2.5px]" />
                              <span>{totalWatched > 0 ? 'Watched' : 'Mark as Watched'}</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => addShow(show, 'watching', 'start')}
                              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ios-blue text-white font-bold text-xs hover:bg-blue-600 transition-all shadow-md"
                            >
                              <Plus className="w-4 h-4 stroke-[2.5px]" />
                              <span>Add to Library</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Star Rating if tracked */}
                      {isTracked && (
                        <div className="mt-4 pt-4 border-t border-white/5 dark:border-white/5 border-black/5 flex items-center justify-between">
                          <span className="text-xs font-semibold text-neutral-400">Your Rating</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                onClick={() => rateShow(show.id, star)}
                                className={`p-1 transition-colors ${
                                  (trackedShow?.userRating || 0) >= star
                                    ? 'text-ios-yellow'
                                    : 'text-neutral-600 hover:text-neutral-400'
                                }`}
                              >
                                <Star className="w-4 h-4 fill-current" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* TV Seasons & Episodes Section */
                  <div className="pt-6">
                    {/* Season Tabs Header */}
                    <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                        {seasonNumbers.map(sNum => (
                          <button
                            key={sNum}
                            onClick={() => setActiveSeason(sNum)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                              activeSeason === sNum
                                ? 'bg-ios-blue text-white shadow-sm'
                                : 'text-neutral-400 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            Season {sNum}
                          </button>
                        ))}
                      </div>

                      {/* Mark season watched button */}
                      {isTracked && currentSeasonEpisodes.length > 0 && (
                        <button
                          onClick={() => markSeasonWatched(show.id, activeSeason)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            isSeasonAllWatched
                              ? 'bg-ios-green/15 text-ios-green border-ios-green/30'
                              : 'bg-neutral-800 dark:bg-neutral-800 bg-neutral-100 hover:bg-neutral-700 text-white dark:text-white text-neutral-800 border-white/10'
                          }`}
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>
                            {isSeasonAllWatched ? 'Season Watched' : 'Mark Season Watched'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Episodes List */}
                    <div className="space-y-3">
                      {currentSeasonEpisodes.map(ep => {
                        const isWatched = !!watchedMap[ep.id];
                        const still = ep.image?.medium || ep.image?.original;

                        return (
                          <div
                            key={ep.id}
                            className={`flex items-start gap-3 sm:gap-4 p-3 rounded-2xl border transition-all ${
                              isWatched
                                ? 'bg-neutral-900/30 dark:bg-neutral-900/30 border-white/5 opacity-75'
                                : 'bg-neutral-900/70 dark:bg-neutral-900/70 bg-white border-white/10 dark:border-white/10 border-black/10'
                            }`}
                          >
                            {/* Episode still */}
                            <div className="relative aspect-video w-24 sm:w-28 rounded-xl overflow-hidden bg-neutral-800 shrink-0">
                              {still && (
                                <img
                                  src={still}
                                  alt={ep.name}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              )}
                              <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] font-bold text-white">
                                E{ep.number}
                              </span>
                            </div>

                            {/* Episode Details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-bold text-sm text-white dark:text-white text-neutral-900 leading-snug line-clamp-1">
                                  {ep.name}
                                </h4>
                                <span className="text-[11px] text-neutral-400 shrink-0 font-medium">
                                  {formatAirDate(ep.airdate, ep.airtime)}
                                </span>
                              </div>

                              {ep.summary && (
                                <p className="text-xs text-neutral-400 dark:text-neutral-400 text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                                  {stripHtml(ep.summary)}
                                </p>
                              )}

                              {/* Catch up helper */}
                              {isTracked && !isWatched && (
                                <button
                                  onClick={() => markAllPreviousWatched(show.id, ep.id)}
                                  className="mt-2 text-[11px] font-medium text-neutral-400 hover:text-ios-blue transition-colors"
                                >
                                  Mark all previous watched up to here &rarr;
                                </button>
                              )}
                            </div>

                            {/* Watched Toggle Button */}
                            <button
                              onClick={() => {
                                if (!isTracked) {
                                  addShow(show, 'watching', 'start').then(() => {
                                    toggleEpisodeWatched(show.id, ep.id);
                                  });
                                } else {
                                  toggleEpisodeWatched(show.id, ep.id);
                                }
                              }}
                              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                isWatched
                                  ? 'bg-ios-green text-white shadow-md'
                                  : 'bg-neutral-800 dark:bg-neutral-800 bg-neutral-100 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-white/10'
                              }`}
                              title={isWatched ? 'Mark unwatched' : 'Mark watched'}
                            >
                              <Check className={`w-4 h-4 stroke-[2.5px] ${isWatched ? 'scale-110' : ''}`} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-neutral-400">Show not found</div>
          )}
        </div>
      </div>
    </div>
  );
};
