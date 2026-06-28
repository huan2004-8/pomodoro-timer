import { useState, useCallback, useRef, useEffect } from 'react';
import { TimerMode, TimerState, TimerSettings, TimerAction } from '../types/timer';

const DEFAULT_SETTINGS: TimerSettings = {
  pomodoroDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  soundEnabled: true,
};

function loadSettings(): TimerSettings {
  try {
    const saved = localStorage.getItem('pomodoro-settings');
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

function getDurationForMode(mode: TimerMode, settings: TimerSettings): number {
  switch (mode) {
    case 'pomodoro':
      return settings.pomodoroDuration * 60;
    case 'shortBreak':
      return settings.shortBreakDuration * 60;
    case 'longBreak':
      return settings.longBreakDuration * 60;
  }
}

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'START':
      return { ...state, isRunning: true };

    case 'PAUSE':
      return { ...state, isRunning: false };

    case 'RESET':
      return {
        ...state,
        timeLeft: getDurationForMode(state.mode, loadSettings()),
        isRunning: false,
      };

    case 'SKIP': {
      const settings = loadSettings();
      let nextMode: TimerMode = state.mode;
      if (state.mode === 'pomodoro') {
        const newCompleted = state.completedPomodoros + 1;
        nextMode =
          newCompleted % settings.longBreakInterval === 0
            ? 'longBreak'
            : 'shortBreak';
      } else {
        nextMode = 'pomodoro';
      }
      return {
        ...state,
        mode: nextMode,
        timeLeft: getDurationForMode(nextMode, settings),
        completedPomodoros:
          nextMode === 'shortBreak' || nextMode === 'longBreak'
            ? state.completedPomodoros + 1
            : state.completedPomodoros,
        isRunning: false,
      };
    }

    case 'TICK': {
      if (!state.isRunning || state.timeLeft <= 0) return state;
      const newTime = state.timeLeft - 1;
      if (newTime < 0) {
        // Timer finished - handled externally
        return state;
      }
      return { ...state, timeLeft: newTime };
    }

    case 'MODE_CHANGE': {
      const settings = loadSettings();
      return {
        ...state,
        mode: action.payload,
        timeLeft: getDurationForMode(action.payload, settings),
        isRunning: false,
      };
    }

    case 'INCREMENT_SESSION':
      return { ...state, sessionCount: state.sessionCount + 1 };

    default:
      return state;
  }
}

export function useTimer() {
  const settings = useRef(loadSettings());
  const initialTime = useRef(
    getDurationForMode('pomodoro', settings.current)
  );

  const [state, setState] = useState<TimerState>({
    mode: 'pomodoro',
    timeLeft: initialTime.current,
    isRunning: false,
    completedPomodoros: 0,
    sessionCount: 0,
    isLongBreakDue: false,
  });

  const intervalRef = useRef<number | null>(null);

  const tick = useCallback(() => {
    setState((prev) => {
      if (!prev.isRunning || prev.timeLeft <= 0) return prev;
      const newState = { ...prev, timeLeft: prev.timeLeft - 1 };

      if (newState.timeLeft === 0) {
        // Timer completed
        if (newState.mode === 'pomodoro') {
          const newCompleted = newState.completedPomodoros + 1;
          const s = loadSettings();
          const nextMode: TimerMode =
            newCompleted % s.longBreakInterval === 0
              ? 'longBreak'
              : 'shortBreak';

          // Trigger notification
          if (newState.mode === 'pomodoro') {
            try {
              const audioCtx = new (window.AudioContext ||
                (window as any).webkitAudioContext)();
              const oscillator = audioCtx.createOscillator();
              const gainNode = audioCtx.createGain();
              oscillator.connect(gainNode);
              gainNode.connect(audioCtx.destination);
              oscillator.frequency.value = 800;
              oscillator.type = 'sine';
              gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
              gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                audioCtx.currentTime + 0.5
              );
              oscillator.start(audioCtx.currentTime);
              oscillator.stop(audioCtx.currentTime + 0.5);

              setTimeout(() => {
                const osc2 = audioCtx.createOscillator();
                const gain2 = audioCtx.createGain();
                osc2.connect(gain2);
                gain2.connect(audioCtx.destination);
                osc2.frequency.value = 1000;
                osc2.type = 'sine';
                gain2.gain.setValueAtTime(0.3, audioCtx.currentTime);
                gain2.gain.exponentialRampToValueAtTime(
                  0.01,
                  audioCtx.currentTime + 0.5
                );
                osc2.start(audioCtx.currentTime);
                osc2.stop(audioCtx.currentTime + 0.5);
              }, 300);
            } catch {
              // Audio not available
            }
          }

          return {
            ...newState,
            mode: nextMode,
            timeLeft: getDurationForMode(nextMode, loadSettings()),
            completedPomodoros: newCompleted,
            sessionCount: newState.sessionCount + 1,
            isRunning: loadSettings().autoStartBreaks,
          };
        } else {
          // Break finished, go back to pomodoro
          if (newState.mode === 'shortBreak' || newState.mode === 'longBreak') {
            try {
              const audioCtx = new (window.AudioContext ||
                (window as any).webkitAudioContext)();
              const oscillator = audioCtx.createOscillator();
              const gainNode = audioCtx.createGain();
              oscillator.connect(gainNode);
              gainNode.connect(audioCtx.destination);
              oscillator.frequency.value = 600;
              oscillator.type = 'sine';
              gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
              gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                audioCtx.currentTime + 0.8
              );
              oscillator.start(audioCtx.currentTime);
              oscillator.stop(audioCtx.currentTime + 0.8);
            } catch {
              // ignore
            }
          }

          return {
            ...newState,
            mode: 'pomodoro',
            timeLeft: getDurationForMode('pomodoro', loadSettings()),
            isRunning: loadSettings().autoStartPomodoros,
          };
        }
      }

      return newState;
    });
  }, []);

  // Effect to manage the interval
  useEffect(() => {
    if (state.isRunning) {
      intervalRef.current = window.setInterval(tick, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [state.isRunning, tick]);

  const dispatch = useCallback((action: TimerAction) => {
    setState((prev) => timerReducer(prev, action));
  }, []);

  const updateSettings = useCallback((partial: Partial<TimerSettings>) => {
    const current = loadSettings();
    const updated = { ...current, ...partial };
    localStorage.setItem('pomodoro-settings', JSON.stringify(updated));
    settings.current = updated;

    // Reset timer if mode-specific settings changed
    setState((prev) => ({
      ...prev,
      timeLeft:
        !prev.isRunning || prev.timeLeft === 0
          ? getDurationForMode(prev.mode, updated)
          : prev.timeLeft,
    }));
  }, []);

  return {
    state,
    dispatch,
    updateSettings,
    settings: settings.current,
  };
}

// Format seconds into MM:SS
export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds
    .toString()
    .padStart(2, '0')}`;
}

// Get progress percentage for circular progress
export function getProgress(
  timeLeft: number,
  total: number
): number {
  return total > 0 ? (total - timeLeft) / total : 0;
}

// Get mode label
export function getModeLabel(mode: TimerMode): string {
  switch (mode) {
    case 'pomodoro':
      return '专注时间';
    case 'shortBreak':
      return '短休息';
    case 'longBreak':
      return '长休息';
  }
}

// Get mode color
export function getModeColor(mode: TimerMode): string {
  switch (mode) {
    case 'pomodoro':
      return '#ef4444'; // red-500
    case 'shortBreak':
      return '#22c55e'; // green-500
    case 'longBreak':
      return '#3b82f6'; // blue-500
  }
}
