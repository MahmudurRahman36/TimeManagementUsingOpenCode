import { useMemo } from 'react';

const CircularProgress = ({
  progress = 0,
  timeRemaining = 0,
  size = 280,
  strokeWidth = 12,
  color = 'pomodoro-work',
  isRunning = false,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const timeString = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const colorMap = {
    'pomodoro-work': { stroke: '#10b981', text: 'text-pomodoro-work', glow: 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.5))' },
    'pomodoro-break': { stroke: '#3b82f6', text: 'text-pomodoro-break', glow: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.5))' },
    'pomodoro-long-break': { stroke: '#8b5cf6', text: 'text-pomodoro-long-break', glow: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))' },
  };

  const currentColor = colorMap[color] || colorMap['pomodoro-work'];

  const trackClasses = useMemo(
    () =>
      [
        'timer-circle',
        isRunning && 'animate-pulse-slow',
      ]
        .filter(Boolean)
        .join(' '),
    [isRunning]
  );

  return (
    <div className="relative flex items-center justify-center" role="timer" aria-live="polite" aria-label={`Time remaining: ${timeString}`}>
      <svg
        width={size}
        height={size}
        className={trackClasses}
        style={{ filter: isRunning ? currentColor.glow : 'none' }}
      >
        <defs>
          <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={currentColor.stroke} stopOpacity="1" />
            <stop offset="100%" stopColor={currentColor.stroke} stopOpacity="0.6" />
          </linearGradient>
        </defs>

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
          className="opacity-30"
        />

        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#gradient-${color})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="progress-ring-circle"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        />

        {[0, 0.25, 0.5, 0.75].map((pct) => {
          const angle = pct * 2 * Math.PI - Math.PI / 2;
          const x = size / 2 + radius * Math.cos(angle);
          const y = size / 2 + radius * Math.sin(angle);
          return (
            <circle
              key={pct}
              cx={x}
              cy={y}
              r={2}
              fill={currentColor.stroke}
              className="opacity-40"
            />
          );
        })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span
          className={`font-mono text-5xl font-bold tracking-tighter ${currentColor.text}`}
          aria-hidden="true"
        >
          {timeString}
        </span>
        <span className="text-sm text-pomodoro-text-light mt-1 font-medium tracking-wide uppercase">
          {Math.round(progress)}% complete
        </span>
      </div>
    </div>
  );
};

export default CircularProgress;
