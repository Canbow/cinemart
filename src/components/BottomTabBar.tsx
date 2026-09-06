import React from 'react';
import { useApp } from '../context/AppContext';
import { Play, Calendar, Layers, Search, BarChart3 } from 'lucide-react';

interface TabItem {
  id: 'up-next' | 'upcoming' | 'library' | 'search' | 'stats';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: string;
}

export const BottomTabBar: React.FC = () => {
  const { activeTab, setActiveTab, readyNowItems, tonightItems } = useApp();

  const tabs: TabItem[] = [
    { id: 'up-next', label: 'Up Next', icon: Play, badge: readyNowItems.length },
    { id: 'upcoming', label: 'Upcoming', icon: Calendar, badge: tonightItems.length > 0 ? tonightItems.length : undefined, badgeColor: 'bg-ios-yellow text-black' },
    { id: 'library', label: 'Library', icon: Layers },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'stats', label: 'Stats', icon: BarChart3 },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-white/[0.08] dark:border-white/[0.08] border-black/[0.06] safe-bottom bg-neutral-950/80 dark:bg-neutral-950/80 bg-white/80 backdrop-blur-xl">
      <nav className="flex items-center justify-around px-2 py-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-150 relative ${
                isActive
                  ? 'text-ios-blue scale-105'
                  : 'text-neutral-400 dark:text-neutral-500 hover:text-neutral-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 text-[10px] font-bold px-1.5 py-0.2 rounded-full leading-tight ${
                      tab.badgeColor || 'bg-ios-blue text-white'
                    }`}
                  >
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span className={`text-[11px] mt-1 font-medium ${isActive ? 'font-semibold' : ''}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
