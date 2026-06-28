import React from 'react';
import { TimerSettings } from '../types/timer';

interface SettingsPanelProps {
  settings: TimerSettings;
  onUpdate: (partial: Partial<TimerSettings>) => void;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onUpdate,
  onClose,
}) => {
  const [editing, setEditing] = React.useState(false);
  const [local, setLocal] = React.useState(settings);

  const handleSave = () => {
    onUpdate(local);
    setEditing(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
      <div
        className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-[340px] max-h-[90vh] overflow-y-auto animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">设置</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="space-y-5">
          {/* Duration settings */}
          <div>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">时长（分钟）</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'pomodoroDuration' as const, label: '专注', color: '#ef4444' },
                { key: 'shortBreakDuration' as const, label: '短休息', color: '#22c55e' },
                { key: 'longBreakDuration' as const, label: '长休息', color: '#3b82f6' },
              ].map(({ key, label, color }) => (
                <div key={key} className="bg-gray-800/50 rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-2">{label}</div>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={local[key]}
                    onChange={(e) =>
                      setLocal((prev) => ({
                        ...prev,
                        [key]: parseInt(e.target.value) || 1,
                      }))
                    }
                    className="w-full bg-transparent text-xl font-mono text-center outline-none"
                    style={{ color }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Long break interval */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">每几轮长休息</label>
            <input
              type="number"
              min={2}
              max={10}
              value={local.longBreakInterval}
              onChange={(e) =>
                setLocal((prev) => ({
                  ...prev,
                  longBreakInterval: parseInt(e.target.value) || 4,
                }))
              }
              className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-2.5 text-center outline-none focus:border-gray-500 transition-colors"
            />
          </div>

          {/* Toggles */}
          <div>
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">自动选项</h3>
            <div className="space-y-3">
              {[
                { key: 'autoStartBreaks' as const, label: '休息结束后自动开始' },
                { key: 'autoStartPomodoros' as const, label: '专注结束后自动开始' },
                { key: 'soundEnabled' as const, label: '提示音' },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between bg-gray-800/30 rounded-xl px-4 py-3">
                  <span className="text-sm text-gray-300">{label}</span>
                  <button
                    onClick={() =>
                      setLocal((prev) => ({
                        ...prev,
                        [key]: !prev[key],
                      }))
                    }
                    className={`w-11 h-6 rounded-full transition-colors duration-200 relative ${
                      local[key] ? 'bg-green-500' : 'bg-gray-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform duration-200 shadow-sm ${
                        local[key] ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Save button */}
          <button
            onClick={handleSave}
            className="w-full bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white font-medium py-3 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
};
