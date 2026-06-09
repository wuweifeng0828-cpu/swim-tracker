export default function ProgressBar({ current, total, color = 'indigo' }) {
  const pct = total === 0 ? 0 : Math.round((current / total) * 100);

  const trackColor = {
    indigo: 'bg-indigo-900/40',
    violet: 'bg-violet-900/40',
    blue: 'bg-blue-900/40',
    purple: 'bg-purple-900/40',
  }[color] || 'bg-indigo-900/40';

  const fillColor = {
    indigo: 'bg-indigo-400',
    violet: 'bg-violet-400',
    blue: 'bg-blue-400',
    purple: 'bg-purple-400',
  }[color] || 'bg-indigo-400';

  const textColor = {
    indigo: 'text-indigo-300',
    violet: 'text-violet-300',
    blue: 'text-blue-300',
    purple: 'text-purple-300',
  }[color] || 'text-indigo-300';

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-400">今日进度</span>
        <span className={`text-xs font-semibold ${textColor}`}>{current}/{total} · {pct}%</span>
      </div>
      <div className={`w-full h-2 rounded-full ${trackColor} overflow-hidden`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${fillColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
