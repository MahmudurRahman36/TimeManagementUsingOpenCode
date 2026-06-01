import { useState, useEffect, useCallback } from 'react';
import { taskDB } from '../utils/db';

/**
 * Custom hook for task CRUD operations with IndexedDB persistence
 * Returns { tasks, addTask, updateTask, deleteTask, completeTask, loading }
 */
const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const allTasks = await taskDB.getAll();
      setTasks(allTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = useCallback(async (task) => {
    try {
      const id = await taskDB.add(task);
      await fetchTasks();
      return id;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  }, [fetchTasks]);

  const updateTask = useCallback(async (id, changes) => {
    try {
      await taskDB.update(id, changes);
      await fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }, [fetchTasks]);

  const deleteTask = useCallback(async (id) => {
    try {
      await taskDB.delete(id);
      await fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }, [fetchTasks]);

  const completeTask = useCallback(async (id, completed) => {
    try {
      await taskDB.update(id, { completed });
      await fetchTasks();
    } catch (error) {
      console.error('Error completing task:', error);
      throw error;
    }
  }, [fetchTasks]);

  return { tasks, addTask, updateTask, deleteTask, completeTask, loading };
};

export default useTasks;
