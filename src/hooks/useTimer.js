import { useState, useRef, useCallback, useEffect } from 'react';
import { notify, requestNotificationPermission } from '../utils/notifications';

const SESSION_TYPES = {
  work: { label: 'Work', defaultDuration: 25 * 60 },
  shortBreak: { label: 'Short Break', defaultDuration: 5 * 60 },
  longBreak: { label: 'Long Break', defaultDuration: 15 * 60 },
};

// Export constants for use in other components
export const MODES = {
  WORK: 'work',
  SHORT_BREAK: 'shortBreak',
  LONG_BREAK: 'longBreak',
};

export const DEFAULT_DURATIONS = {
  [MODES.WORK]: 25 * 60,
  [MODES.SHORT_BREAK]: 5 * 60,
  [MODES.LONG_BREAK]: 15 * 60,
};

export function useTimer(settings = {}) {
  const {
    workDuration: workMinutes,
    shortBreakDuration: shortBreakMinutes,
    longBreakDuration: longBreakMinutes,
    sessionsBeforeLongBreak = 4,
    autoStartBreaks = false,
    autoStartWork = false,
    soundEnabled = true,
  } = settings;

  // Convert minutes from settings to seconds for internal use
  const workDuration = typeof workMinutes === 'number' ? workMinutes * 60 : SESSION_TYPES.work.defaultDuration;
  const shortBreakDuration = typeof shortBreakMinutes === 'number' ? shortBreakMinutes * 60 : SESSION_TYPES.shortBreak.defaultDuration;
  const longBreakDuration = typeof longBreakMinutes === 'number' ? longBreakMinutes * 60 : SESSION_TYPES.longBreak.defaultDuration;

  const [sessionType, setSessionType] = useState('work');
  const [timeRemaining, setTimeRemaining] = useState(workDuration);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  const intervalRef = useRef(null);
  const totalTimeRef = useRef(workDuration);

  const totalTime = totalTimeRef.current;
  const progress = ((totalTime - timeRemaining) / totalTime) * 100;

  const getDuration = useCallback(
    (type) => {
      switch (type) {
        case 'work':
          return workDuration;
        case 'shortBreak':
          return shortBreakDuration;
        case 'longBreak':
          return longBreakDuration;
        default:
          return workDuration;
      }
    },
    [workDuration, shortBreakDuration, longBreakDuration]
  );

  const switchSession = useCallback(
    (nextType) => {
      const duration = getDuration(nextType);
      totalTimeRef.current = duration;
      setTimeRemaining(duration);
      setSessionType(nextType);
      setIsRunning(false);

      if (
        (nextType === 'work' && autoStartWork) ||
        (nextType !== 'work' && autoStartBreaks)
      ) {
        setTimeout(() => setIsRunning(true), 100);
      }
    },
    [getDuration, autoStartWork, autoStartBreaks]
  );

  const handleSessionComplete = useCallback(async () => {
    await notify(sessionType, soundEnabled);

    if (sessionType === 'work') {
      const newCount = completedSessions + 1;
      setCompletedSessions(newCount);

      if (newCount >= sessionsBeforeLongBreak) {
        setCompletedSessions(0);
        switchSession('longBreak');
      } else {
        switchSession('shortBreak');
      }
    } else {
      switchSession('work');
    }
  }, [sessionType, completedSessions, sessionsBeforeLongBreak, soundEnabled, switchSession]);

  const start = useCallback(async () => {
    await requestNotificationPermission();
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    const duration = getDuration(sessionType);
    totalTimeRef.current = duration;
    setTimeRemaining(duration);
  }, [sessionType, getDuration]);

  const skip = useCallback(() => {
    handleSessionComplete();
  }, [handleSessionComplete]);

  const setSession = useCallback(
    (type) => {
      setIsRunning(false);
      const duration = getDuration(type);
      totalTimeRef.current = duration;
      setTimeRemaining(duration);
      setSessionType(type);
    },
    [getDuration]
  );

  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, handleSessionComplete]);

  useEffect(() => {
    if (isRunning && timeRemaining === 0) {
      setIsRunning(false);
    }
  }, [timeRemaining, isRunning]);

  return {
    sessionType,
    timeRemaining,
    totalTime,
    progress,
    isRunning,
    completedSessions,
    sessionsBeforeLongBreak,
    start,
    pause,
    reset,
    skip,
    setSession,
    sessionLabel: SESSION_TYPES[sessionType]?.label || 'Work',
  };
}
