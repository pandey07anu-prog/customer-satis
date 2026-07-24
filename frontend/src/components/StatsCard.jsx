import React from 'react';

export default function StatsCard({ title, value, subtext, icon: Icon, color = 'blue', trend }) {
  const colorMap = {
    blue: {
      bg: 'from-blue-500/10 to-indigo-500/5',
      border: 'border-blue-500/20',
      iconBg: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      text: 'text-blue-400',
    },
    emerald: {
      bg: 'from-emerald-500/10 to-teal-500/5',
      border: 'border-emerald-500/20',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      text: 'text-emerald-400',
    },
    rose: {
      bg: 'from-rose-500/10 to-pink-500/5',
      border: 'border-rose-500/20',
      iconBg: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      text: 'text-rose-400',
    },
    amber: {
      bg: 'from-amber-500/10 to-orange-500/5',
      border: 'border-amber-500/20',
      iconBg: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      text: 'text-amber-400',
    },
    purple: {
      bg: 'from-purple-500/10 to-violet-500/5',
      border: 'border-purple-500/20',
      iconBg: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      text: 'text-purple-400',
    },
  };

  const currentTheme = colorMap[color] || colorMap.blue;

  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 border bg-gradient-to-br ${currentTheme.bg} ${currentTheme.border} glass-card glass-card-hover`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-white">{value}</h3>
          {subtext && (
            <p className="mt-1 text-xs text-slate-400 flex items-center gap-1">
              {subtext}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl border ${currentTheme.iconBg}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
          <span className="text-slate-400">Monthly delta</span>
          <span className={`font-semibold ${trend.positive ? 'text-emerald-400' : 'text-rose-400'}`}>
            {trend.positive ? '↑' : '↓'} {trend.label}
          </span>
        </div>
      )}
    </div>
  );
}
