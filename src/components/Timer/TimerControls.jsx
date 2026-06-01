import { useEffect, useCallback } from 'react';

const buttonBase =
  'relative flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm uppercase tracking-wider transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95';

const TimerControls = ({
  isRunning = false,
  onStart,
  onPause,
  onReset,
  onSkip,
  sessionType = 'work',
}) => {
  const colorMap = {
    work: {
      play: 'bg-pomodoro-work hover:bg-pomodoro-work-light text-white focus:ring-pomodoro-work',
      pause: 'bg-pomodoro-work hover:bg-pomodoro-work-light text-white focus:ring-pomodoro-work',
    },
    shortBreak: {
      play: 'bg-pomodoro-break hover:bg-pomodoro-break-light text-white focus:ring-pomodoro-break',
      pause: 'bg-pomodoro-break hover:bg-pomodoro-break-light text-white focus:ring-pomodoro-break',
    },
    longBreak: {
      play: 'bg-pomodoro-long-break hover:bg-pomodoro-long-break-light text-white focus:ring-pomodoro-long-break',
      pause: 'bg-pomodoro-long-break hover:bg-pomodoro-long-break-light text-white focus:ring-pomodoro-long-break',
    },
  };

  const colors = colorMap[sessionType] || colorMap.work;

  const handleKeyDown = useCallback(
    (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          isRunning ? onPause?.() : onStart?.();
          break;
        case 'KeyR':
          e.preventDefault();
          onReset?.();
          break;
        case 'KeyS':
          e.preventDefault();
          onSkip?.();
          break;
        default:
          break;
      }
    },
    [isRunning, onStart, onPause, onReset, onSkip]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex flex-col items-center gap-4" role="group" aria-label="Timer controls">
      <div className="flex items-center gap-3">
        {isRunning ? (
          <button
            onClick={onPause}
            className={`${buttonBase} ${colors.pause}`}
            aria-label="Pause timer (Space)"
          >
            <PauseIcon />
            Pause
          </button>
        ) : (
          <button
            onClick={onStart}
            className={`${buttonBase} ${colors.play}`}
            aria-label="Start timer (Space)"
          >
            <PlayIcon />
            Start
          </button>
        )}

        <button
          onClick={onReset}
          className={`${buttonBase} bg-gray-200 hover:bg-gray-300 text-gray-700 focus:ring-gray-400`}
          aria-label="Reset timer (R)"
        >
          <ResetIcon />
          Reset
        </button>

        <button
          onClick={onSkip}
          className={`${buttonBase} bg-gray-100 hover:bg-gray-200 text-gray-500 focus:ring-gray-300`}
          aria-label="Skip to next session (S)"
        >
          <SkipIcon />
        </button>
      </div>

      <div className="flex items-center gap-4 text-xs text-pomodoro-text-light">
        <ShortcutHint keys={['Space']} action={isRunning ? 'Pause' : 'Start'} />
        <ShortcutHint keys={['R']} action="Reset" />
        <ShortcutHint keys={['S']} action="Skip" />
      </div>
    </div>
  );
};

const ShortcutHint = ({ keys, action }) => (
  <span className="flex items-center gap-1.5">
    <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-[10px] font-mono font-bold">
      {keys.join('+')}
    </kbd>
    <span className="text-pomodoro-text-light">{action}</span>
  </span>
);

const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
  </svg>
);

const ResetIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const SkipIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M6 4l10 8-10 8V4zm10 0v16h2V4h-2z" />
  </svg>
);

export default TimerControls;
