import { useState, useEffect } from 'react';
import CircularProgress from './CircularProgress';
import TimerControls from './TimerControls';
import { useTimer } from '../../hooks/useTimer';
import { settingsDB } from '../../utils/db';

const SESSION_TABS = [
  { key: 'work', label: 'Work', color: 'bg-pomodoro-work', textColor: 'text-pomodoro-work' },
  { key: 'shortBreak', label: 'Short Break', color: 'bg-pomodoro-break', textColor: 'text-pomodoro-break' },
  { key: 'longBreak', label: 'Long Break', color: 'bg-pomodoro-long-break', textColor: 'text-pomodoro-long-break' },
];

const colorForSession = {
  work: 'pomodoro-work',
  shortBreak: 'pomodoro-break',
  longBreak: 'pomodoro-long-break',
};

const Timer = () => {
  const [settings, setSettings] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const defaults = await settingsDB.getDefaults();
        setSettings(defaults);
      } catch {
        setSettings({});
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const timer = useTimer(settings);

  const {
    sessionType,
    timeRemaining,
    progress,
    isRunning,
    completedSessions,
    sessionsBeforeLongBreak,
    start,
    pause,
    reset,
    skip,
    setSession,
    sessionLabel,
  } = timer;

  if (isLoading) {
    return (
      <div className="card flex items-center justify-center min-h-[400px]">
        <div className="text-pomodoro-text-light animate-pulse">Loading timer...</div>
      </div>
    );
  }

  return (
    <div className="card max-w-md mx-auto">
      <SessionTabs
        sessionType={sessionType}
        completedSessions={completedSessions}
        sessionsBeforeLongBreak={sessionsBeforeLongBreak}
        onSessionChange={setSession}
        isRunning={isRunning}
      />

      <div className="flex flex-col items-center gap-6 mt-6">
        <CircularProgress
          progress={progress}
          timeRemaining={timeRemaining}
          size={280}
          strokeWidth={12}
          color={colorForSession[sessionType]}
          isRunning={isRunning}
        />

        <SessionLabel label={sessionLabel} isRunning={isRunning} />

        <TimerControls
          isRunning={isRunning}
          onStart={start}
          onPause={pause}
          onReset={reset}
          onSkip={skip}
          sessionType={sessionType}
        />

        <SessionIndicator
          completedSessions={completedSessions}
          sessionsBeforeLongBreak={sessionsBeforeLongBreak}
        />
      </div>
    </div>
  );
};

const SessionTabs = ({ sessionType, completedSessions, sessionsBeforeLongBreak, onSessionChange, isRunning }) => (
  <div className="flex rounded-lg bg-gray-100 p-1" role="tablist" aria-label="Session type">
    {SESSION_TABS.map(({ key, label, color, textColor }) => {
      const isActive = sessionType === key;
      return (
        <button
          key={key}
          role="tab"
          aria-selected={isActive}
          aria-controls={`panel-${key}`}
          onClick={() => onSessionChange(key)}
          disabled={isRunning}
          className={[
            'flex-1 py-2.5 px-3 text-sm font-semibold rounded-md transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-offset-1',
            isActive
              ? `${color} text-white shadow-sm`
              : `${textColor} hover:bg-white/60`,
            isRunning && !isActive && 'opacity-50 cursor-not-allowed',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {label}
        </button>
      );
    })}
  </div>
);

const SessionLabel = ({ label, isRunning }) => (
  <div className="text-center">
    <h2 className="text-xl font-bold text-pomodoro-text">{label}</h2>
    {isRunning && (
      <p className="text-xs text-pomodoro-text-light mt-0.5 animate-pulse">In progress...</p>
    )}
  </div>
);

const SessionIndicator = ({ completedSessions, sessionsBeforeLongBreak }) => (
  <div className="flex items-center gap-2 mt-2" aria-label={`Session ${completedSessions + 1} of ${sessionsBeforeLongBreak}`}>
    {Array.from({ length: sessionsBeforeLongBreak }).map((_, i) => (
      <div
        key={i}
        className={`w-3 h-3 rounded-full transition-all duration-300 ${
          i < completedSessions
            ? 'bg-pomodoro-work scale-110'
            : 'bg-gray-200'
        }`}
        aria-hidden="true"
      />
    ))}
  </div>
);

export default Timer;
