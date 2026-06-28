// Timer mode states
export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';

export interface TimerSettings {
  pomodoroDuration: number;     // minutes
  shortBreakDuration: number;   // minutes
  longBreakDuration: number;    // minutes
  longBreakInterval: number;    // number of pomodoros before long break
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  soundEnabled: boolean;
}

export interface TimerState {
  mode: TimerMode;
  timeLeft: number;             // seconds remaining
  isRunning: boolean;
  completedPomodoros: number;   // total completed in current session
  sessionCount: number;         // how many pomodoros done today
  isLongBreakDue: boolean;
}

export type TimerAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'SKIP' }
  | { type: 'TICK' }
  | { type: 'MODE_CHANGE'; payload: TimerMode }
  | { type: 'SETTINGS_UPDATE'; payload: Partial<TimerSettings> }
  | { type: 'INCREMENT_SESSION' };
