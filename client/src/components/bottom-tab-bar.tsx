import { Dice1, Heart } from "lucide-react";

interface BottomTabBarProps {
  activeTab: 'spinner' | 'favorite';
  onTabChange: (tab: 'spinner' | 'favorite') => void;
}

export default function BottomTabBar({ activeTab, onTabChange }: BottomTabBarProps) {
  const tabs = [
    {
      key: 'spinner' as const,
      label: 'Spinner',
      icon: Dice1,
      emoji: '🎰'
    },
    {
      key: 'favorite' as const,
      label: 'Favorite',
      icon: Heart,
      emoji: '⭐'
    }
  ];

  return (
    <div className="fixed bottom-0 w-full z-50">
      <div className="max-w-[420px] mx-auto">
        <div className="bg-white/95 backdrop-blur-sm shadow-lg rounded-t-xl border-t border-coral-400/20 mx-2 mb-2">
          <div className="px-4 py-2">
            <div className="flex justify-around">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                
                return (
                  <button
                    key={tab.key}
                    onClick={() => onTabChange(tab.key)}
                    className={`flex flex-col items-center py-2 px-3 rounded-xl transition-all min-w-[80px] ${
                      isActive
                        ? 'bg-coral-50 text-coral-600'
                        : 'text-gray-500 hover:text-coral-500 hover:bg-coral-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-center w-7 h-7 mb-1">
                      {/* Use emoji for mobile-friendly display */}
                      <span className="text-base">{tab.emoji}</span>
                    </div>
                    <span className={`text-xs font-medium ${
                      isActive ? 'text-coral-600' : 'text-gray-500'
                    }`}>
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}