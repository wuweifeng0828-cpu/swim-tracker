import { useState } from 'react';

export default function FlashCard({ item, onKnow, onDontKnow, isKnown, color }) {
  const [flipped, setFlipped] = useState(false);

  const handleFlip = () => {
    if (!flipped) setFlipped(true);
  };

  const handleKnow = (e) => {
    e.stopPropagation();
    setFlipped(false);
    setTimeout(() => onKnow(item.id), 150);
  };

  const handleDontKnow = (e) => {
    e.stopPropagation();
    setFlipped(false);
    setTimeout(() => onDontKnow(item.id), 150);
  };

  const accentBorder = {
    indigo: 'border-indigo-500/30',
    violet: 'border-violet-500/30',
    blue: 'border-blue-500/30',
    purple: 'border-purple-500/30',
  }[color] || 'border-indigo-500/30';

  const accentGlow = {
    indigo: 'shadow-indigo-900/30',
    violet: 'shadow-violet-900/30',
    blue: 'shadow-blue-900/30',
    purple: 'shadow-purple-900/30',
  }[color] || 'shadow-indigo-900/30';

  const pronunciationColor = {
    indigo: 'text-indigo-300',
    violet: 'text-violet-300',
    blue: 'text-blue-300',
    purple: 'text-purple-300',
  }[color] || 'text-indigo-300';

  const knowBtnColor = {
    indigo: 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700',
    violet: 'bg-violet-600 hover:bg-violet-500 active:bg-violet-700',
    blue: 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700',
    purple: 'bg-purple-600 hover:bg-purple-500 active:bg-purple-700',
  }[color] || 'bg-indigo-600 hover:bg-indigo-500';

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* Card */}
      <div
        onClick={handleFlip}
        className={`w-full min-h-[260px] rounded-2xl border ${accentBorder} bg-gray-800/80 shadow-xl ${accentGlow} cursor-pointer select-none transition-all duration-200 active:scale-[0.98] flex flex-col items-center justify-center px-6 py-8 relative overflow-hidden`}
        role="button"
        aria-label="Tap to reveal meaning"
      >
        {/* Known badge */}
        {isKnown && (
          <span className="absolute top-3 right-4 text-xs bg-green-700/70 text-green-200 px-2 py-0.5 rounded-full">
            已掌握 ✓
          </span>
        )}

        {/* English front */}
        <div className="flex flex-col items-center text-center gap-3">
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">English</p>
          <h2 className="text-white font-bold leading-tight text-center"
            style={{ fontSize: item.english.length > 25 ? '1.4rem' : item.english.length > 15 ? '1.8rem' : '2.2rem' }}
          >
            {item.english}
          </h2>

          {!flipped && (
            <p className="text-gray-500 text-sm mt-4 animate-pulse">点击查看中文含义</p>
          )}
        </div>

        {/* Back content (revealed on tap) */}
        {flipped && (
          <div className="mt-5 flex flex-col items-center gap-3 w-full border-t border-gray-700 pt-5 animate-in fade-in duration-200">
            {/* Chinese meaning */}
            <div className="text-center">
              <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">中文</p>
              <p className="text-white text-2xl font-semibold">{item.chinese}</p>
            </div>

            {/* Pronunciation */}
            <div className="text-center">
              <p className="text-gray-400 text-xs uppercase tracking-widest mb-1">发音</p>
              <p className={`text-lg font-mono font-medium ${pronunciationColor}`}>
                🔊 {item.pronunciation}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Action buttons */}
      {flipped ? (
        <div className="flex gap-3 w-full">
          <button
            onClick={handleDontKnow}
            className="flex-1 py-4 rounded-xl bg-gray-700 hover:bg-gray-600 active:bg-gray-800 text-white font-semibold text-base transition-colors duration-150 flex items-center justify-center gap-2"
          >
            <span>😅</span>
            <span>不认识</span>
          </button>
          <button
            onClick={handleKnow}
            className={`flex-1 py-4 rounded-xl ${knowBtnColor} text-white font-semibold text-base transition-colors duration-150 flex items-center justify-center gap-2`}
          >
            <span>👍</span>
            <span>认识</span>
          </button>
        </div>
      ) : (
        <button
          onClick={handleFlip}
          className="w-full py-4 rounded-xl bg-gray-700/50 border border-gray-600/50 text-gray-400 font-medium text-base transition-colors duration-150 hover:bg-gray-700"
        >
          点击卡片查看答案
        </button>
      )}
    </div>
  );
}
