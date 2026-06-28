import React from 'react';
import { TimerState } from '../types/timer';

interface StatsBarProps {
  state: TimerState;
}

export const StatsBar: React.FC<StatsBarProps> = ({ state }) => {
  // Calculate today's stats
  const todayPomodoros = state.sessionCount;
  const totalFocusMinutes = todayPomodoros * 25;

  return (
    <div className="flex items-center justify-center gap-6 text-gray-400 text-xs">
      <div className="flex items-center gap-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span>{todayPomodoros} 个番茄</span>
      </div>
      <div className="flex items-center gap-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
        <span>{totalFocusMinutes} 分钟</span>
      </div>
    </div>
  );
};
