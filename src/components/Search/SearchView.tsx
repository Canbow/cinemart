import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Show, WatchStatus } from '../../types';
import { searchMedia, fetchPopularShows, fetchPopularMovies, stripHtml } from '../../services/api';
import { Search, X, Plus, Check, Sparkles, TrendingUp, Film, Tv, Clapperboard } from 'lucide-react';

export const SearchView: React.FC = () => {
  const { library, addShow, setSelectedShowId, mediaTypeFilter, setMediaTypeFilter } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Show[]>([]);
  const [popularShows, setPopularShows] = useState<Show[]>([]);
  const [popularMovies, setPopularMovies] = useState<Show[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingPopular, setIsLoadingPopular] = useState(true);

  // Modal for smart onboarding starting point
  const [targetShow, setTargetShow] = useState<Show | null>(null);
  const [startOption, setStartOption] = useState<'start' | 'caught_up' | 'custom'>('start');
  const [customSeason, setCustomSeason] = useState(1);
  const [customEpisode, setCustomEpisode] = useState(1);

  // Custom movie/show quick add modal
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customType, setCustomType] = useState<'movie' | 'show'>('movie');
  const [customYear, setCustomYear] = useState('2024');
  const [customRuntime, setCustomRuntime] = useState('120');
  const [customPoster, setCustomPoster] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  // Focus search input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Fetch popular shows & movies for instant discover
  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const [shows, movies] = await Promise.all([
          fetchPopularShows(),
          fetchPopularMovies(),
        ]);
        if (isMounted) {
          setPopularShows(shows);
          setPopularMovies(movies);
          setIsLoadingPopular(false);
        }
      } catch (err) {
        console.error('Error fetching popular:', err);
        if (isMounted) setIsLoadingPopular(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  // Debounced search for both TV shows and movies
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      const mediaResults = await searchMedia(query, mediaTypeFilter);
      setResults(mediaResults);
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, mediaTypeFilter]);

  const handleOpenAddModal = (e: React.MouseEvent, show: Show) => {
    e.stopPropagation();
    const isMovie = show.mediaType === 'movie' || show.type === 'Movie';
    if (isMovie) {
      // For movies, add straight to library as ready to watch!
      addShow(show, 'watching', 'start');
      return;
    }
    setTargetShow(show);
    setStartOption('start');
    setCustomSeason(1);
    setCustomEpisode(1);
  };

  const handleConfirmAdd = async () => {
    if (!targetShow) return;
    await addShow(targetShow, 'watching', startOption, customSeason, customEpisode);
    setTargetShow(null);
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const runtimeNum = parseInt(customRuntime, 10) || 120;
    const isMovie = customType === 'movie';
    const newMedia: Show = {
      id: Date.now(),
      name: customTitle.trim(),
      type: isMovie ? 'Movie' : 'Scripted',
      mediaType: customType,
      language: 'English',
      genres: [isMovie ? 'Movie' : 'Drama'],
      status: 'Released',
      runtime: runtimeNum,
      averageRuntime: runtimeNum,
      premiered: `${customYear}-01-01`,
      image: customPoster.trim() ? { medium: customPoster.trim(), original: customPoster.trim() } : undefined,
      episodes: [{
        id: Date.now() + 1,
        season: 1,
        number: 1,
        name: isMovie ? 'Feature Film' : 'Episode 1',
        airdate: `${customYear}-01-01`,
        airtime: '',
        runtime: runtimeNum,
      }],
    };

    await addShow(newMedia, 'watching', 'start');
    setIsCustomModalOpen(false);
    setCustomTitle('');
    setCustomPoster('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white dark:text-white text-neutral-900">
            Discover & Search
          </h1>
          <p className="text-sm sm:text-base text-neutral-400 dark:text-neutral-400 text-neutral-600 mt-1">
            Search thousands of TV shows and movies to start tracking.
          </p>
        </div>

        <button
          onClick={() => setIsCustomModalOpen(true)}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-neutral-800 dark:bg-neutral-800 bg-neutral-200 hover:bg-neutral-700 text-white dark:text-white text-neutral-900 transition-colors border border-white/10"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Custom Title</span>
        </button>
      </div>

      {/* Filter Tabs (All / Shows / Movies) */}
      <div className="flex items-center gap-2 mb-4">
        {(
          [
            { id: 'all', label: 'All Media', icon: Clapperboard },
            { id: 'show', label: 'TV Shows Only', icon: Tv },
            { id: 'movie', label: 'Movies Only', icon: Film },
          ] as const
        ).map(tab => {
          const Icon = tab.icon;
          const isActive = mediaTypeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setMediaTypeFilter(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-ios-blue text-white shadow-md'
                  : 'bg-neutral-900/60 dark:bg-neutral-900/60 bg-neutral-200 text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Bar Input */}
      <div className="relative mb-8">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={
            mediaTypeFilter === 'movie'
              ? 'Search movies (e.g. Dune, Oppenheimer, Interstellar, The Batman)...'
              : mediaTypeFilter === 'show'
              ? 'Search TV shows (e.g. Severance, Succession, The Bear)...'
              : 'Search shows & movies (e.g. Severance, Dune, The Bear, Inception)...'
          }
          className="w-full bg-neutral-900/80 dark:bg-neutral-900/80 bg-white border border-white/15 dark:border-white/15 border-black/10 rounded-2xl pl-12 pr-10 py-3.5 text-sm sm:text-base text-white dark:text-white text-neutral-900 placeholder:text-neutral-500 shadow-md focus:outline-none focus:border-ios-blue transition-colors"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results or Discover Shelves */}
      {query.trim() ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
              {isSearching ? 'Searching…' : `Search Results (${results.length})`}
            </h2>
          </div>

          {results.length === 0 && !isSearching ? (
            <div className="text-center py-16 text-neutral-400 text-sm">
              No results found for "{query}". You can add it manually using "Add Custom Title".
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {results.map(item => renderMediaCard(item))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-10">
          {/* Popular & Acclaimed Movies Shelf */}
          {(mediaTypeFilter === 'all' || mediaTypeFilter === 'movie') && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-purple-400" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
                    Popular & Acclaimed Movies
                  </h2>
                </div>
                <span className="text-xs font-semibold text-neutral-500">
                  {popularMovies.length} Films
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                {popularMovies.slice(0, 12).map(movie => renderMediaCard(movie))}
              </div>
            </div>
          )}

          {/* Popular & Trending Shows Shelf */}
          {(mediaTypeFilter === 'all' || mediaTypeFilter === 'show') && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Tv className="w-4 h-4 text-ios-blue" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400">
                  Trending TV Shows
                </h2>
              </div>

              {isLoadingPopular ? (
                <div className="text-center py-12 text-neutral-400 text-sm">
                  Loading popular shows…
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                  {popularShows.map(show => renderMediaCard(show))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Smart TV Show Onboarding Modal */}
      {targetShow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 dark:bg-neutral-900 bg-white border border-white/10 dark:border-white/10 border-black/10 rounded-3xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-white dark:text-white text-neutral-900">
              Add "{targetShow.name}" to Library
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              Choose where you want to start tracking this show.
            </p>

            <div className="space-y-2.5 mt-5">
              <label
                onClick={() => setStartOption('start')}
                className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                  startOption === 'start'
                    ? 'border-ios-blue bg-ios-blue/10 text-white'
                    : 'border-white/10 text-neutral-300 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="startOption"
                  checked={startOption === 'start'}
                  onChange={() => setStartOption('start')}
                  className="mt-1"
                />
                <div>
                  <div className="text-sm font-bold text-white dark:text-white text-neutral-900">
                    Start from the beginning (S01 · E01)
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    Ready to watch from the pilot episode.
                  </div>
                </div>
              </label>

              <label
                onClick={() => setStartOption('caught_up')}
                className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                  startOption === 'caught_up'
                    ? 'border-ios-blue bg-ios-blue/10 text-white'
                    : 'border-white/10 text-neutral-300 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="startOption"
                  checked={startOption === 'caught_up'}
                  onChange={() => setStartOption('caught_up')}
                  className="mt-1"
                />
                <div>
                  <div className="text-sm font-bold text-white dark:text-white text-neutral-900">
                    I'm caught up to current
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    Marks all aired episodes as watched. Notifies you of new releases.
                  </div>
                </div>
              </label>

              <label
                onClick={() => setStartOption('custom')}
                className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                  startOption === 'custom'
                    ? 'border-ios-blue bg-ios-blue/10 text-white'
                    : 'border-white/10 text-neutral-300 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="startOption"
                  checked={startOption === 'custom'}
                  onChange={() => setStartOption('custom')}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="text-sm font-bold text-white dark:text-white text-neutral-900">
                    Pick where I am right now
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    Start at a specific season and episode.
                  </div>
                  {startOption === 'custom' && (
                    <div className="flex items-center gap-2 mt-3">
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-neutral-400">Season:</span>
                        <input
                          type="number"
                          min="1"
                          max="50"
                          value={customSeason}
                          onChange={e => setCustomSeason(parseInt(e.target.value) || 1)}
                          className="w-14 bg-neutral-800 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-neutral-400">Episode:</span>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={customEpisode}
                          onChange={e => setCustomEpisode(parseInt(e.target.value) || 1)}
                          className="w-14 bg-neutral-800 border border-white/10 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setTargetShow(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAdd}
                className="px-5 py-2 rounded-xl bg-ios-blue text-white text-xs font-bold hover:bg-blue-600 transition-colors shadow-md shadow-ios-blue/20"
              >
                Add Show
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Title Modal */}
      {isCustomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleCreateCustom}
            className="bg-neutral-900 dark:bg-neutral-900 bg-white border border-white/10 dark:border-white/10 border-black/10 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-lg font-bold text-white dark:text-white text-neutral-900">
                Add Custom Show or Movie
              </h3>
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 mb-1.5">
                Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCustomType('movie')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    customType === 'movie'
                      ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                      : 'border-white/10 text-neutral-400'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Movie</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCustomType('show')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    customType === 'show'
                      ? 'bg-ios-blue/20 border-ios-blue text-ios-blue'
                      : 'border-white/10 text-neutral-400'
                  }`}
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>TV Show</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={customTitle}
                onChange={e => setCustomTitle(e.target.value)}
                placeholder="e.g. Inception, Severance"
                className="w-full bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-ios-blue"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">
                  Release Year
                </label>
                <input
                  type="text"
                  value={customYear}
                  onChange={e => setCustomYear(e.target.value)}
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-400 mb-1">
                  Runtime (mins)
                </label>
                <input
                  type="number"
                  value={customRuntime}
                  onChange={e => setCustomRuntime(e.target.value)}
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 mb-1">
                Poster Image URL (optional)
              </label>
              <input
                type="url"
                value={customPoster}
                onChange={e => setCustomPoster(e.target.value)}
                placeholder="https://..."
                className="w-full bg-neutral-800 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-ios-blue text-white text-xs font-bold hover:bg-blue-600"
              >
                Add to Library
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  function renderMediaCard(item: Show) {
    const isTracked = !!library[item.id];
    const isMovie = item.mediaType === 'movie' || item.type === 'Movie';
    const posterSrc = item.image?.medium || item.image?.original;
    const network = item.webChannel?.name || item.network?.name;

    return (
      <div
        key={item.id}
        onClick={() => setSelectedShowId(item.id)}
        className="group relative flex flex-col cursor-pointer"
      >
        {/* Poster Frame */}
        <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden bg-neutral-800 border border-white/10 dark:border-white/10 border-black/10 shadow-sm group-hover:shadow-xl group-hover:border-white/30 transition-all duration-300">
          {posterSrc ? (
            <img
              src={posterSrc}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4 text-center text-xs text-neutral-500">
              {item.name}
            </div>
          )}

          {/* Media Type pill (Movie vs Show) */}
          <div className="absolute top-2 left-2 flex items-center gap-1">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md shadow-sm ${
                isMovie
                  ? 'bg-purple-600/90 text-white'
                  : 'bg-ios-blue/90 text-white'
              }`}
            >
              {isMovie ? 'Movie' : 'TV'}
            </span>
          </div>

          {/* Add / Added Button */}
          <button
            onClick={e => {
              if (!isTracked) {
                handleOpenAddModal(e, item);
              }
            }}
            className={`absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-all ${
              isTracked
                ? 'bg-ios-green text-white cursor-default'
                : 'bg-white/90 hover:bg-ios-blue hover:text-white text-neutral-900 active:scale-95'
            }`}
            title={isTracked ? 'In Library' : 'Add to Library'}
          >
            {isTracked ? (
              <Check className="w-4 h-4 stroke-[2.5px]" />
            ) : (
              <Plus className="w-4 h-4 stroke-[2.5px]" />
            )}
          </button>
        </div>

        {/* Info */}
        <div className="mt-2">
          <h3 className="font-bold text-xs sm:text-sm text-white dark:text-white text-neutral-900 truncate group-hover:text-ios-blue transition-colors">
            {item.name}
          </h3>
          <div className="flex items-center gap-1 text-[11px] text-neutral-400 mt-0.5 font-medium">
            {item.premiered && <span>{item.premiered.split('-')[0]}</span>}
            {isMovie && item.runtime && <span>• {Math.floor(item.runtime / 60)}h {item.runtime % 60}m</span>}
            {!isMovie && item.genres.length > 0 && <span>• {item.genres[0]}</span>}
          </div>
        </div>
      </div>
    );
  }
};
