import { useCallback } from 'react';
import { settingsDB } from '../utils/db';

/**
 * Custom hook for IndexedDB storage operations via Dexie.js
 * Provides get, set, remove, and clear operations
 */
const useStorage = () => {
  const get = useCallback(async (key, defaultValue = null) => {
    try {
      return await settingsDB.get(key, defaultValue);
    } catch (error) {
      console.error(`Error getting key "${key}" from storage:`, error);
      return defaultValue;
    }
  }, []);

  const set = useCallback(async (key, value) => {
    try {
      await settingsDB.set(key, value);
      return true;
    } catch (error) {
      console.error(`Error setting key "${key}" in storage:`, error);
      return false;
    }
  }, []);

  const remove = useCallback(async (key) => {
    try {
      await settingsDB.delete(key);
      return true;
    } catch (error) {
      console.error(`Error removing key "${key}" from storage:`, error);
      return false;
    }
  }, []);

  const clear = useCallback(async () => {
    try {
      const allSettings = await settingsDB.getAll();
      const keys = Object.keys(allSettings);
      await Promise.all(keys.map((key) => settingsDB.delete(key)));
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  }, []);

  return { get, set, remove, clear };
};

export default useStorage;
