import React, { useCallback } from 'react';
import { useTimer, getModeLabel, getModeColor } from './hooks/useTimer';
import { CircularTimer } from './components/CircularTimer';
import { SettingsPanel } from './components/SettingsPanel';
import { StatsBar } from './components/StatsBar';
import { TimerMode, TimerSettings } from './types/timer';

export default function App() {
  const { state, dispatch, updateSettings, settings } = useTimer();
  const [showSettings, setShowSettings] = React.useState(false);

  // Handle tray actions
  React.useEffect(() => {
    if (window.electronAPI) {
      const cleanup = window.electronAPI.onTrayAction((action) => {
        switch (action) {
          case 'start-pomodoro':
            dispatch({ type: 'MODE_CHANGE', payload: 'pomodoro' });
            dispatch({ type: 'START' });
            break;
          case 'start-break':
            dispatch({ type: 'START' });
            break;
          case 'pause':
            dispatch({ type: 'PAUSE' });
            break;
          case 'resume':
            dispatch({ type: 'START' });
            break;
          case 'reset':
            dispatch({ type: 'RESET' });
            break;
        }
      });
      return cleanup;
    }
  }, [dispatch]);

  // Window drag handlers - use electronAPI instead of deprecated electron namespace
  const handleMouseDown = useCallback(() => {
    if (window.electronAPI?.startDrag) {
      window.electronAPI.startDrag();
    }
  }, []);

  return (
    <div
      className="h-screen w-screen flex flex-col items-center justify-between select-none overflow-hidden"
      style={{
        background: `linear-gradient(180deg,
          ${getModeColor(state.mode)}15 0%,
          #0f172a 40%,
          #020617 100%)`,
        transition: 'background 0.5s ease',
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Title bar (draggable area) */}
      <div
        className="w-full flex items-center justify-between px-5 pt-4 pb-2"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">🍅</span>
          <span className="text-xs text-gray-500 font-medium tracking-wide">POMODORO</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="w-8 h-8 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 flex items-center justify-center transition-all duration-200"
            title="设置"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
          {/* Window controls */}
          <div className="flex items-center gap-1">
            <button
              className="w-8 h-8 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 flex items-center justify-center transition-all duration-200"
              onClick={() => {
                window.electronAPI?.minimizeWindow();
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
            <button
              className="w-8 h-8 rounded-lg bg-gray-800/50 hover:bg-red-600/80 flex items-center justify-center transition-all duration-200"
              onClick={() => {
                window.electronAPI?.closeWindow();
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Main timer content */}
      <div className="flex-1 flex flex-col items-center justify-center w-full px-6">
        <CircularTimer
          state={state}
          onToggle={() =>
            state.isRunning
              ? dispatch({ type: 'PAUSE' })
              : dispatch({ type: 'START' })
          }
          onReset={() => dispatch({ type: 'RESET' })}
          onSkip={() => dispatch({ type: 'SKIP' })}
          onModeChange={(mode: TimerMode) =>
            dispatch({ type: 'MODE_CHANGE', payload: mode })
          }
        />
      </div>

      {/* Bottom stats */}
      <div className="pb-6 flex flex-col items-center gap-3 w-full">
        <StatsBar state={state} />

        {/* Quote / motivational text */}
        <div className="text-center">
          <p className="text-xs text-gray-600 italic">
            {state.mode === 'pomodoro'
              ? '一次只专注一件事'
              : state.mode === 'shortBreak'
              ? '短暂休息，更好地出发'
              : '好好放松一下吧'}
          </p>
        </div>
      </div>

      {/* Settings modal */}
      {showSettings && (
        <SettingsPanel
          settings={settings}
          onUpdate={(partial: Partial<TimerSettings>) => updateSettings(partial)}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
