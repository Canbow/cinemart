import React, { useEffect } from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { BottomTabBar } from './components/BottomTabBar';
import { ReadyNowView } from './components/UpNext/ReadyNowView';
import { UpcomingView } from './components/Upcoming/UpcomingView';
import { LibraryView } from './components/Library/LibraryView';
import { SearchView } from './components/Search/SearchView';
import { StatsView } from './components/Stats/StatsView';
import { ShowDetailModal } from './components/ShowDetail/ShowDetailModal';
import { SettingsModal } from './components/Settings/SettingsModal';

export const App: React.FC = () => {
  const { activeTab, setActiveTab, isLoading } = useApp();

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing inside inputs/textareas
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        setActiveTab('search');
      } else if (e.key === '1') {
        setActiveTab('up-next');
      } else if (e.key === '2') {
        setActiveTab('upcoming');
      } else if (e.key === '3') {
        setActiveTab('library');
      } else if (e.key === '4') {
        setActiveTab('search');
      } else if (e.key === '5') {
        setActiveTab('stats');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveTab]);

  return (
    <div className="min-h-screen bg-[#08080a] dark:bg-[#08080a] bg-[#f8f8fa] text-white dark:text-white text-neutral-900 flex flex-col font-sans transition-colors duration-200">
      {/* Desktop & Tablet Top Navbar */}
      <Navbar />

      {/* Main Tab Content */}
      <main className="flex-1 pb-20 md:pb-12">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-ios-blue border-t-transparent animate-spin" />
              <span className="text-xs text-neutral-400 font-medium tracking-wide">
                Loading Up Next…
              </span>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'up-next' && <ReadyNowView />}
            {activeTab === 'upcoming' && <UpcomingView />}
            {activeTab === 'library' && <LibraryView />}
            {activeTab === 'search' && <SearchView />}
            {activeTab === 'stats' && <StatsView />}
          </>
        )}
      </main>

      {/* Detail Modal */}
      <ShowDetailModal />

      {/* Settings & Importer Modal */}
      <SettingsModal />

      {/* Mobile Floating Bottom Bar */}
      <BottomTabBar />
    </div>
  );
};
