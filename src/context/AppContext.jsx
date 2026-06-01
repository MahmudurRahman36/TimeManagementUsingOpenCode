import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import useStorage from '../hooks/useStorage';
import useTasks from '../hooks/useTasks';
import { settingsDB } from '../utils/db';
import { MODES, DEFAULT_DURATIONS } from '../hooks/useTimer';

const AppContext = createContext(null);

const initialState = {
  timer: {
    mode: MODES.WORK,
    timeRemaining: DEFAULT_DURATIONS[MODES.WORK],
    isRunning: false,
    sessionsCompleted: 0,
  },
  tasks: [],
  settings: {
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    sessionsBeforeLongBreak: 4,
    autoStartBreaks: false,
    autoStartWork: false,
    soundEnabled: true,
  },
  loading: true,
};

const ACTION_TYPES = {
  SET_LOADING: 'SET_LOADING',
  SET_SETTINGS: 'SET_SETTINGS',
  SET_TIMER: 'SET_TIMER',
  UPDATE_TIMER: 'UPDATE_TIMER',
  SET_TASKS: 'SET_TASKS',
  ADD_TASK: 'ADD_TASK',
  UPDATE_TASK: 'UPDATE_TASK',
  DELETE_TASK: 'DELETE_TASK',
  INCREMENT_SESSIONS: 'INCREMENT_SESSIONS',
  RESET_SESSIONS: 'RESET_SESSIONS',
};

function appReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.SET_LOADING:
      return { ...state, loading: action.payload };

    case ACTION_TYPES.SET_SETTINGS:
      return { ...state, settings: { ...state.settings, ...action.payload } };

    case ACTION_TYPES.SET_TIMER:
      return { ...state, timer: { ...state.timer, ...action.payload } };

    case ACTION_TYPES.UPDATE_TIMER:
      return {
        ...state,
        timer: {
          ...state.timer,
          timeRemaining: action.payload.timeRemaining,
          isRunning: action.payload.isRunning ?? state.timer.isRunning,
          mode: action.payload.mode ?? state.timer.mode,
        },
      };

    case ACTION_TYPES.SET_TASKS:
      return { ...state, tasks: action.payload };

    case ACTION_TYPES.ADD_TASK:
      return { ...state, tasks: [...state.tasks, action.payload] };

    case ACTION_TYPES.UPDATE_TASK:
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload } : t
        ),
      };

    case ACTION_TYPES.DELETE_TASK:
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload),
      };

    case ACTION_TYPES.INCREMENT_SESSIONS:
      return {
        ...state,
        timer: {
          ...state.timer,
          sessionsCompleted: state.timer.sessionsCompleted + 1,
        },
      };

    case ACTION_TYPES.RESET_SESSIONS:
      return {
        ...state,
        timer: { ...state.timer, sessionsCompleted: 0 },
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const storage = useStorage();
  const { tasks, addTask, updateTask, deleteTask, completeTask, loading: tasksLoading } = useTasks();

  // Load settings from IndexedDB on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        dispatch({ type: ACTION_TYPES.SET_LOADING, payload: true });
        const defaults = await settingsDB.getDefaults();
        dispatch({ type: ACTION_TYPES.SET_SETTINGS, payload: defaults });
      } catch (error) {
        console.error('Error loading settings:', error);
      } finally {
        dispatch({ type: ACTION_TYPES.SET_LOADING, payload: false });
      }
    };
    loadSettings();
  }, []);

  // Persist settings to IndexedDB when they change
  useEffect(() => {
    if (state.loading) return;
    const persistSettings = async () => {
      try {
        await Promise.all(
          Object.entries(state.settings).map(([key, value]) => storage.set(key, value))
        );
      } catch (error) {
        console.error('Error persisting settings:', error);
      }
    };
    persistSettings();
  }, [state.settings, state.loading, storage]);

  const updateSettings = useCallback((newSettings) => {
    dispatch({ type: ACTION_TYPES.SET_SETTINGS, payload: newSettings });
  }, []);

  const updateTimer = useCallback((timerUpdate) => {
    dispatch({ type: ACTION_TYPES.UPDATE_TIMER, payload: timerUpdate });
  }, []);

  const incrementSessions = useCallback(() => {
    dispatch({ type: ACTION_TYPES.INCREMENT_SESSIONS });
  }, []);

  const resetSessions = useCallback(() => {
    dispatch({ type: ACTION_TYPES.RESET_SESSIONS });
  }, []);

  const setTasks = useCallback((tasks) => {
    dispatch({ type: ACTION_TYPES.SET_TASKS, payload: tasks });
  }, []);

  const value = {
    state: {
      ...state,
      tasks,
      loading: state.loading || tasksLoading,
    },
    actions: {
      updateSettings,
      updateTimer,
      incrementSessions,
      resetSessions,
      setTasks,
      addTask,
      updateTask,
      deleteTask,
      completeTask,
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

AppProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
