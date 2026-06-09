import { useState, useEffect, useCallback } from 'react';
import { categories, encouragingMessages } from './data/vocabulary.js';
import FlashCard from './components/FlashCard.jsx';
import BottomNav from './components/BottomNav.jsx';
import ProgressBar from './components/ProgressBar.jsx';

// ─── localStorage helpers ───────────────────────────────────────────────────

function loadState() {
  try {
    const raw = localStorage.getItem('dailyPhoneEnglish_v1');
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

function saveState(state) {
  try {
    localStorage.setItem('dailyPhoneEnglish_v1', JSON.stringify(state));
  } catch (_) {}
}

function todayStr() {
  return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function initState() {
  const saved = loadState();
  const today = todayStr();

  // Default known sets per category
  const knownPerCat = {};
  categories.forEach((c) => { knownPerCat[c.id] = []; });

  if (!saved) {
    return {
      knownPerCat,       // { [catId]: string[] of item ids }
      streak: 0,
      lastStudyDate: null,
      totalLearned: 0,
    };
  }

  // Merge saved known sets (keep learned words across days)
  const merged = { ...knownPerCat, ...saved.knownPerCat };

  // Recalculate streak
  let streak = saved.streak || 0;
  const last = saved.lastStudyDate;
  if (last) {
    const diffDays = Math.round(
      (new Date(today) - new Date(last)) / 86400000
    );
    if (diffDays > 1) streak = 0; // broke streak
  }

  return {
    knownPerCat: merged,
    streak,
    lastStudyDate: saved.lastStudyDate || null,
    totalLearned: saved.totalLearned || 0,
  };
}

// ─── Main App ───────────────────────────────────────────────────────────────

export default function App() {
  const [appState, setAppState] = useState(() => initState());
  const [activeTab, setActiveTab] = useState(categories[0].id);
  const [cardIndex, setCardIndex] = useState(0);
  const [sessionKnown, setSessionKnown] = useState({}); // tracks this session's answers
  const [showComplete, setShowComplete] = useState(false);
  const [completeMsg, setCompleteMsg] = useState('');

  // Persist whenever appState changes
  useEffect(() => {
    saveState(appState);
  }, [appState]);

  const activeCat = categories.find((c) => c.id === activeTab);
  const items = activeCat.items;
  const knownIds = appState.knownPerCat[activeTab] || [];

  // Build queue: unknown items first, known items at the end
  const unknownItems = items.filter((i) => !knownIds.includes(i.id));
  const knownItems = items.filter((i) => knownIds.includes(i.id));
  const queue = [...unknownItems, ...knownItems];

  const currentItem = queue[cardIndex] || queue[0];

  // knownCounts for bottom nav badges
  const knownCounts = {};
  categories.forEach((c) => {
    knownCounts[c.id] = (appState.knownPerCat[c.id] || []).length;
  });

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setCardIndex(0);
    setSessionKnown({});
    setShowComplete(false);
  };

  const markStudied = useCallback(() => {
    const today = todayStr();
    setAppState((prev) => {
      const last = prev.lastStudyDate;
      let streak = prev.streak;
      if (last !== today) {
        const diffDays = last
          ? Math.round((new Date(today) - new Date(last)) / 86400000)
          : 0;
        streak = diffDays <= 1 ? streak + 1 : 1;
      }
      return { ...prev, lastStudyDate: today, streak };
    });
  }, []);

  const handleKnow = useCallback((itemId) => {
    // Add to known list
    setAppState((prev) => {
      const existing = prev.knownPerCat[activeTab] || [];
      if (existing.includes(itemId)) return prev;
      const updated = [...existing, itemId];
      return {
        ...prev,
        knownPerCat: { ...prev.knownPerCat, [activeTab]: updated },
        totalLearned: prev.totalLearned + 1,
      };
    });
    setSessionKnown((prev) => ({ ...prev, [itemId]: 'know' }));
    markStudied();
    advanceCard();
  }, [activeTab, markStudied]);

  const handleDontKnow = useCallback((itemId) => {
    // Remove from known if previously marked (re-learn it)
    setAppState((prev) => {
      const existing = prev.knownPerCat[activeTab] || [];
      const updated = existing.filter((id) => id !== itemId);
      const lost = existing.length - updated.length;
      return {
        ...prev,
        knownPerCat: { ...prev.knownPerCat, [activeTab]: updated },
        totalLearned: Math.max(0, prev.totalLearned - lost),
      };
    });
    setSessionKnown((prev) => ({ ...prev, [itemId]: 'dontknow' }));
    markStudied();
    advanceCard();
  }, [activeTab, markStudied]);

  const advanceCard = () => {
    setCardIndex((prev) => {
      const next = prev + 1;
      if (next >= queue.length) {
        // Completed the deck
        const msg = encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
        setCompleteMsg(msg);
        setShowComplete(true);
        return 0;
      }
      return next;
    });
  };

  const handleRestart = () => {
    setCardIndex(0);
    setSessionKnown({});
    setShowComplete(false);
  };

  const totalKnown = knownIds.length;
  const totalItems = items.length;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col" style={{ paddingBottom: 'calc(64px + env(safe-area-inset-bottom))' }}>
      {/* ── Header ── */}
      <header className="bg-gray-900 border-b border-gray-800 px-4 pt-4 pb-3 flex items-center justify-between sticky top-0 z-40">
        <div>
          <h1 className="text-base font-bold text-white leading-tight">每日手机英语</h1>
          <p className="text-xs text-gray-500">Daily Phone English</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Streak */}
          <div className="flex flex-col items-center bg-orange-950/60 border border-orange-800/40 rounded-xl px-3 py-1.5">
            <span className="text-lg leading-none">🔥</span>
            <span className="text-xs font-bold text-orange-300">{appState.streak}天</span>
          </div>
          {/* Total learned */}
          <div className="flex flex-col items-center bg-gray-800/60 border border-gray-700/40 rounded-xl px-3 py-1.5">
            <span className="text-xs font-bold text-white">{appState.totalLearned}</span>
            <span className="text-xs text-gray-400">已学</span>
          </div>
        </div>
      </header>

      {/* ── Category title bar ── */}
      <div className="px-4 pt-4 pb-2 bg-gray-950">
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-lg font-bold text-white">{activeCat.icon} {activeCat.label}</span>
            <span className="text-xs text-gray-500 ml-2">{activeCat.sublabel}</span>
          </div>
          <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded-lg">
            {totalKnown}/{totalItems} 已掌握
          </span>
        </div>
        <ProgressBar current={totalKnown} total={totalItems} color={activeCat.color} />
      </div>

      {/* ── Main content ── */}
      <main className="flex-1 px-4 pt-2 pb-4 flex flex-col">
        {showComplete ? (
          <CompletionScreen
            message={completeMsg}
            knownCount={totalKnown}
            total={totalItems}
            catLabel={activeCat.label}
            color={activeCat.color}
            onRestart={handleRestart}
            onNextTab={() => {
              const idx = categories.findIndex((c) => c.id === activeTab);
              const next = categories[(idx + 1) % categories.length];
              handleTabChange(next.id);
            }}
          />
        ) : (
          <div className="flex flex-col gap-4">
            {/* Card counter */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>第 {cardIndex + 1} / {queue.length} 张</span>
              <span>
                {unknownItems.length > 0
                  ? `还有 ${unknownItems.length} 个未掌握`
                  : '全部已掌握！复习中'}
              </span>
            </div>

            {currentItem && (
              <FlashCard
                key={currentItem.id + '-' + cardIndex}
                item={currentItem}
                onKnow={handleKnow}
                onDontKnow={handleDontKnow}
                isKnown={knownIds.includes(currentItem.id)}
                color={activeCat.color}
              />
            )}

            {/* Mini progress dots */}
            <DotProgress queue={queue} currentIndex={cardIndex} knownIds={knownIds} color={activeCat.color} />

            {/* Tips */}
            <div className="mt-2 bg-gray-800/40 rounded-xl px-4 py-3 border border-gray-700/30">
              <p className="text-xs text-gray-400 leading-relaxed">
                💡 <strong className="text-gray-300">学习提示：</strong>先看英文猜意思，再点击查看中文和发音。选"认识"表示你已掌握这个词。
              </p>
            </div>
          </div>
        )}
      </main>

      {/* ── Bottom nav ── */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        knownCounts={knownCounts}
      />
    </div>
  );
}

// ─── Dot progress indicator ─────────────────────────────────────────────────

function DotProgress({ queue, currentIndex, knownIds, color }) {
  const MAX_DOTS = 20;
  const shown = queue.slice(0, MAX_DOTS);

  const activeDot = {
    indigo: 'bg-indigo-400',
    violet: 'bg-violet-400',
    blue: 'bg-blue-400',
    purple: 'bg-purple-400',
  }[color] || 'bg-indigo-400';

  return (
    <div className="flex flex-wrap justify-center gap-1.5 mt-1">
      {shown.map((item, idx) => {
        const isKnown = knownIds.includes(item.id);
        const isCurrent = idx === currentIndex;
        return (
          <span
            key={item.id}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              isCurrent
                ? `${activeDot} scale-150`
                : isKnown
                ? 'bg-green-500/70'
                : 'bg-gray-600'
            }`}
          />
        );
      })}
      {queue.length > MAX_DOTS && (
        <span className="text-xs text-gray-600 self-center">+{queue.length - MAX_DOTS}</span>
      )}
    </div>
  );
}

// ─── Completion screen ───────────────────────────────────────────────────────

function CompletionScreen({ message, knownCount, total, catLabel, color, onRestart, onNextTab }) {
  const pct = Math.round((knownCount / total) * 100);

  const bgGradient = {
    indigo: 'from-indigo-950 to-gray-950',
    violet: 'from-violet-950 to-gray-950',
    blue: 'from-blue-950 to-gray-950',
    purple: 'from-purple-950 to-gray-950',
  }[color] || 'from-indigo-950 to-gray-950';

  const accentText = {
    indigo: 'text-indigo-300',
    violet: 'text-violet-300',
    blue: 'text-blue-300',
    purple: 'text-purple-300',
  }[color] || 'text-indigo-300';

  const btnColor = {
    indigo: 'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700',
    violet: 'bg-violet-600 hover:bg-violet-500 active:bg-violet-700',
    blue: 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700',
    purple: 'bg-purple-600 hover:bg-purple-500 active:bg-purple-700',
  }[color] || 'bg-indigo-600 hover:bg-indigo-500';

  return (
    <div className={`flex-1 flex flex-col items-center justify-center bg-gradient-to-b ${bgGradient} rounded-2xl py-10 px-6 text-center gap-6 min-h-[400px]`}>
      <div className="text-6xl">🎉</div>
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">{catLabel} 完成！</h2>
        <p className="text-gray-300 text-base leading-relaxed">{message}</p>
      </div>

      {/* Score */}
      <div className="flex gap-6">
        <div className="flex flex-col items-center">
          <span className={`text-3xl font-bold ${accentText}`}>{knownCount}</span>
          <span className="text-xs text-gray-400">已掌握</span>
        </div>
        <div className="w-px bg-gray-700" />
        <div className="flex flex-col items-center">
          <span className="text-3xl font-bold text-gray-300">{total}</span>
          <span className="text-xs text-gray-400">总单词</span>
        </div>
        <div className="w-px bg-gray-700" />
        <div className="flex flex-col items-center">
          <span className={`text-3xl font-bold ${accentText}`}>{pct}%</span>
          <span className="text-xs text-gray-400">掌握率</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col gap-3 w-full">
        <button
          onClick={onNextTab}
          className={`w-full py-4 rounded-xl ${btnColor} text-white font-semibold text-base transition-colors duration-150`}
        >
          学下一个分类 →
        </button>
        <button
          onClick={onRestart}
          className="w-full py-3 rounded-xl bg-gray-800 hover:bg-gray-700 active:bg-gray-900 text-gray-300 font-medium text-base transition-colors duration-150 border border-gray-700"
        >
          重新练习本分类
        </button>
      </div>
    </div>
  );
}
