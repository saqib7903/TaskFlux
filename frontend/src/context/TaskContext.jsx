import React, { createContext, useState, useEffect, useContext } from 'react';
import { taskService } from '../services/api';
import { useAuth } from './AuthContext';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Setup toast notification helper
  const addToast = (message, type = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch tasks whenever the logged-in user state changes
  const fetchTasks = async () => {
    if (!user) {
      setTasks([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  // Create Task
  const createTask = async (taskData) => {
    setError(null);
    try {
      const newTask = await taskService.createTask(taskData);
      setTasks((prev) => [newTask, ...prev]);
      addToast('Task created successfully!', 'success');
      return newTask;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Update Task (stages, details, etc.)
  const updateTask = async (id, updates) => {
    setError(null);
    
    // Optimistic Update for smooth drag-and-drop or fast UI state transition
    const originalTasks = [...tasks];
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, ...updates } : t))
    );

    try {
      const updatedTask = await taskService.updateTask(id, updates);
      // Replace with actual server response
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? updatedTask : t))
      );
      return updatedTask;
    } catch (err) {
      // Revert to original on failure
      setTasks(originalTasks);
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Delete Task
  const deleteTask = async (id) => {
    setError(null);
    
    // Optimistic Update
    const originalTasks = [...tasks];
    setTasks((prev) => prev.filter((t) => t._id !== id));

    try {
      await taskService.deleteTask(id);
      addToast('Task deleted successfully!', 'success');
    } catch (err) {
      // Revert on failure
      setTasks(originalTasks);
      addToast(err.message, 'error');
      throw err;
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        toasts,
        addToast,
        removeToast,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
