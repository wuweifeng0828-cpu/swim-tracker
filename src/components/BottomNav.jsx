import { categories } from '../data/vocabulary.js';

export default function BottomNav({ activeTab, onTabChange, knownCounts }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 flex z-50 safe-area-bottom">
      {categories.map((cat) => {
        const isActive = activeTab === cat.id;
        const known = knownCounts[cat.id] || 0;
        const total = cat.items.length;
        const done = known >= total;

        const activeTextColor = {
          indigo: 'text-indigo-400',
          violet: 'text-violet-400',
          blue: 'text-blue-400',
          purple: 'text-purple-400',
        }[cat.color] || 'text-indigo-400';

        return (
          <button
            key={cat.id}
            onClick={() => onTabChange(cat.id)}
            className={`flex-1 flex flex-col items-center justify-center py-2 px-1 transition-colors duration-150 relative ${
              isActive ? activeTextColor : 'text-gray-500'
            }`}
          >
            <span className="text-xl leading-none mb-0.5">{cat.icon}</span>
            <span className={`text-xs font-medium leading-tight text-center ${isActive ? '' : ''}`}>
              {cat.label}
            </span>
            {done && (
              <span className="absolute top-1 right-2 text-xs">✅</span>
            )}
            {isActive && (
              <span
                className={`absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-b-full ${
                  {
                    indigo: 'bg-indigo-400',
                    violet: 'bg-violet-400',
                    blue: 'bg-blue-400',
                    purple: 'bg-purple-400',
                  }[cat.color]
                }`}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
