import React from 'react';
import { TimerMode, TimerState } from '../types/timer';
import { formatTime, getProgress, getModeLabel, getModeColor } from '../hooks/useTimer';

interface CircularTimerProps {
  state: TimerState;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
  onModeChange: (mode: TimerMode) => void;
}

export const CircularTimer: React.FC<CircularTimerProps> = ({
  state,
  onToggle,
  onReset,
  onSkip,
  onModeChange,
}) => {
  const size = 260;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = getProgress(state.timeLeft, 25 * 60);
  // Use actual duration based on current mode
  const totalSeconds =
    state.mode === 'pomodoro'
      ? 25 * 60
      : state.mode === 'shortBreak'
      ? 5 * 60
      : 15 * 60;
  const currentProgress = totalSeconds > 0 ? (totalSeconds - state.timeLeft) / totalSeconds : 0;
  const strokeDashoffset = circumference * (1 - currentProgress);

  // Calculate which dots to fill (based on completed pomodoros within current cycle)
  const completedInCycle = state.completedPomodoros % 4;

  const color = getModeColor(state.mode);
  const label = getModeLabel(state.mode);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Mode selector tabs */}
      <div className="flex gap-1 bg-gray-800/50 rounded-full p-1">
        {(
          [
            { mode: 'pomodoro', label: '专注' },
            { mode: 'shortBreak', label: '短休息' },
            { mode: 'longBreak', label: '长休息' },
          ] as const
        ).map(({ mode, label: tabLabel }) => (
          <button
            key={mode}
            onClick={() => onModeChange(mode)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              state.mode === mode
                ? 'bg-gray-700 text-white shadow-lg'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {tabLabel}
          </button>
        ))}
      </div>

      {/* Circular timer */}
      <div className="relative flex items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-linear"
            style={{ filter: `drop-shadow(0 0 8px ${color}40)` }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-5xl font-light font-mono tracking-wider"
            style={{ color }}
          >
            {formatTime(state.timeLeft)}
          </span>
          <span className="text-sm text-gray-400 mt-2">{label}</span>
        </div>
      </div>

      {/* Session dots */}
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              i < completedInCycle ? 'scale-100' : 'scale-75'
            }`}
            style={{
              backgroundColor: i < completedInCycle ? color : '#334155',
              boxShadow: i < completedInCycle ? `0 0 6px ${color}60` : 'none',
            }}
          />
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {/* Reset button */}
        <button
          onClick={onReset}
          className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
          title="重置"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
        </button>

        {/* Main play/pause button */}
        <button
          onClick={onToggle}
          className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl"
          style={{
            backgroundColor: color,
            boxShadow: `0 8px 32px ${color}40`,
          }}
        >
          {state.isRunning ? (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <polygon points="6,3 20,12 6,21" />
            </svg>
          )}
        </button>

        {/* Skip button */}
        <button
          onClick={onSkip}
          className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
          title="跳过"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
        </button>
      </div>
    </div>
  );
};
