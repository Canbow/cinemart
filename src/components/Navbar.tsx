import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Play,
  Calendar,
  Layers,
  Search,
  BarChart3,
  Settings,
  Sun,
  Moon,
  Sparkles,
  Film,
  Tv,
  Clapperboard,
} from 'lucide-react';

interface NavTab {
  id: 'up-next' | 'upcoming' | 'library' | 'search' | 'stats';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: string;
}

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    readyNowItems,
    tonightItems,
    settings,
    updateSettings,
    setIsSettingsOpen,
    loadDemoLibrary,
    library,
    mediaTypeFilter,
    setMediaTypeFilter,
    stats,
  } = useApp();

  const isDark = settings.theme === 'dark';

  const showCount = Object.values(library).filter(s => s.mediaType !== 'movie' && s.show.type !== 'Movie').length;
  const movieCount = Object.values(library).filter(s => s.mediaType === 'movie' || s.show.type === 'Movie').length;
  const allCount = Object.keys(library).length;

  const navTabs: NavTab[] = [
    { id: 'up-next', label: 'Up Next', icon: Play, badge: readyNowItems.length },
    { id: 'upcoming', label: 'Upcoming', icon: Calendar, badge: tonightItems.length > 0 ? tonightItems.length : undefined, badgeColor: 'bg-ios-yellow text-black font-extrabold' },
    { id: 'library', label: 'Library', icon: Layers, badge: allCount },
    { id: 'search', label: 'Discover', icon: Search },
    { id: 'stats', label: 'Stats', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-neutral-950/80 dark:bg-neutral-950/80 bg-white/80 backdrop-blur-2xl border-b border-white/[0.08] dark:border-white/[0.08] border-black/[0.06] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand & Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('up-next')}
            className="flex items-center gap-2.5 group focus:outline-none"
            aria-label="CineMart home"
          >
            {/* Apple-styled app sticker icon */}
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-[11px] sm:rounded-[12px] bg-gradient-to-tr from-[#007AFF] via-[#0A84FF] to-[#5AC8FA] flex items-center justify-center shadow-lg shadow-ios-blue/25 ring-1 ring-white/30 group-hover:scale-105 transition-transform duration-200">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-white ml-0.5 drop-shadow-sm" />
              {/* Subtle top glare highlight */}
              <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent rounded-t-[11px]" />
            </div>

            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold tracking-tight text-base sm:text-lg text-white dark:text-white text-neutral-900 leading-none">
                  CineMart
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-white/10 dark:bg-white/10 bg-black/5 text-neutral-400 dark:text-neutral-400 text-neutral-600 border border-white/5 dark:border-white/5 border-black/5">
                  TV & Films
                </span>
              </div>
              <span className="text-[10px] font-semibold text-neutral-400 dark:text-neutral-500 hidden sm:inline-block">
                Never miss an episode
              </span>
            </div>
          </button>
        </div>

        {/* Center: Apple-style Media Segmented Pill Switcher (All | Shows | Movies) */}
        <div className="flex items-center">
          <div className="flex items-center bg-neutral-900/90 dark:bg-neutral-900/90 bg-neutral-200/80 p-1 rounded-xl border border-white/10 dark:border-white/10 border-black/10 shadow-inner">
            <button
              onClick={() => setMediaTypeFilter('all')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                mediaTypeFilter === 'all'
                  ? 'bg-neutral-800 dark:bg-neutral-800 bg-white text-white dark:text-white text-neutral-900 shadow-md border border-white/10 dark:border-white/10 border-black/10 scale-[1.02]'
                  : 'text-neutral-400 hover:text-white dark:hover:text-white text-neutral-600'
              }`}
            >
              <span>All</span>
              {allCount > 0 && (
                <span className="text-[10px] opacity-70 font-semibold hidden sm:inline">
                  {allCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMediaTypeFilter('show')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                mediaTypeFilter === 'show'
                  ? 'bg-neutral-800 dark:bg-neutral-800 bg-white text-white dark:text-white text-neutral-900 shadow-md border border-white/10 dark:border-white/10 border-black/10 scale-[1.02]'
                  : 'text-neutral-400 hover:text-white dark:hover:text-white text-neutral-600'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>Shows</span>
              {showCount > 0 && (
                <span className="text-[10px] opacity-70 font-semibold hidden sm:inline">
                  {showCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMediaTypeFilter('movie')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                mediaTypeFilter === 'movie'
                  ? 'bg-neutral-800 dark:bg-neutral-800 bg-white text-white dark:text-white text-neutral-900 shadow-md border border-white/10 dark:border-white/10 border-black/10 scale-[1.02]'
                  : 'text-neutral-400 hover:text-white dark:hover:text-white text-neutral-600'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Movies</span>
              {movieCount > 0 && (
                <span className="text-[10px] opacity-70 font-semibold hidden sm:inline">
                  {movieCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-neutral-900/60 dark:bg-neutral-900/60 bg-neutral-200/50 p-1 rounded-2xl border border-white/5 dark:border-white/5 border-black/5">
          {navTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-neutral-800 dark:bg-neutral-800 bg-white text-white dark:text-white text-neutral-900 shadow-sm'
                    : 'text-neutral-400 hover:text-neutral-200 dark:hover:text-white text-neutral-600 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-ios-blue stroke-[2.5px]' : ''}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`ml-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      tab.badgeColor || 'bg-ios-blue text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Quick Demo button if empty */}
          {allCount === 0 && (
            <button
              onClick={() => loadDemoLibrary()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-ios-yellow/15 text-ios-yellow hover:bg-ios-yellow/25 border border-ios-yellow/30 rounded-xl transition-colors"
              title="Load demo shows & movies"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Demo Data</span>
            </button>
          )}

          {/* Quick Search Button (Desktop) */}
          <button
            onClick={() => setActiveTab('search')}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-neutral-400 bg-neutral-900/60 dark:bg-neutral-900/60 bg-neutral-200/60 border border-white/10 dark:border-white/10 border-black/10 hover:border-ios-blue/40 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-neutral-400" />
            <span className="hidden md:inline">Search...</span>
            <kbd className="px-1.5 py-0.5 text-[10px] bg-neutral-800 dark:bg-neutral-800 bg-neutral-300 rounded font-mono text-neutral-400">
              /
            </kbd>
          </button>

          {/* Mobile Search Button */}
          <button
            onClick={() => setActiveTab('search')}
            className="sm:hidden p-2 rounded-xl text-neutral-400 hover:text-white dark:hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Theme Switcher */}
          <button
            onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
            className="p-2 rounded-xl text-neutral-400 hover:text-white dark:hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Toggle theme"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-neutral-800" />}
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-xl text-neutral-400 hover:text-white dark:hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Settings and Import"
            title="Settings & Importer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
