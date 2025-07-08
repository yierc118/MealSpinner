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
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-coral-400/20 z-50 h-14">
      <div className="max-w-6xl mx-auto px-4 h-full">
        <div className="flex justify-around py-1 h-full">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            
            return (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg transition-all min-h-[44px] ${
                  isActive
                    ? 'bg-coral-50 text-coral-600'
                    : 'text-gray-500 hover:text-coral-500 hover:bg-coral-50/50'
                }`}
              >
                <div className="flex items-center justify-center w-5 h-5 mb-0.5">
                  {/* Use emoji for mobile-friendly display */}
                  <span className="text-sm">{tab.emoji}</span>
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
  );
}