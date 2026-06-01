import Dexie from 'dexie';

// Initialize IndexedDB database
const db = new Dexie('PomodoroTimeManager');

// Define database schema
db.version(1).stores({
  tasks: '++id, title, completed, createdAt',
  sessions: '++id, taskId, type, duration, startTime, endTime',
  settings: 'key, value'
});

// Task operations
export const taskDB = {
  // Add new task
  async add(task) {
    return await db.tasks.add({
      title: task.title,
      description: task.description || '',
      completed: false,
      pomodorosCompleted: 0,
      estimatedPomodoros: task.estimatedPomodoros || 1,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  },

  // Get all tasks
  async getAll() {
    return await db.tasks.toArray();
  },

  // Get single task
  async getById(id) {
    return await db.tasks.get(id);
  },

  // Update task
  async update(id, changes) {
    return await db.tasks.update(id, { ...changes, updatedAt: new Date() });
  },

  // Toggle task completion
  async toggleComplete(id) {
    const task = await db.tasks.get(id);
    if (task) {
      await db.tasks.update(id, {
        completed: !task.completed,
        updatedAt: new Date()
      });
    }
  },

  // Delete task
  async delete(id) {
    return await db.tasks.delete(id);
  },

  // Get incomplete tasks
  async getIncomplete() {
    return await db.tasks.where('completed').equals(0).toArray();
  }
};

// Session operations
export const sessionDB = {
  // Add new session
  async add(session) {
    return await db.sessions.add({
      taskId: session.taskId,
      type: session.type, // 'work' or 'break'
      duration: session.duration,
      startTime: new Date(),
      endTime: null
    });
  },

  // End session
  async end(id) {
    return await db.sessions.update(id, { endTime: new Date() });
  },

  // Get all sessions
  async getAll() {
    return await db.sessions.toArray();
  },

  // Get sessions for a task
  async getByTaskId(taskId) {
    return await db.sessions.where('taskId').equals(taskId).toArray();
  },

  // Get today's sessions
  async getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return await db.sessions.where('startTime').above(today).toArray();
  },

  // Get total focus time today (in minutes)
  async getTodayFocusTime() {
    const sessions = await this.getToday();
    return sessions
      .filter(s => s.type === 'work' && s.endTime)
      .reduce((total, s) => {
        const duration = (new Date(s.endTime) - new Date(s.startTime)) / 60000;
        return total + duration;
      }, 0);
  }
};

// Settings operations
export const settingsDB = {
  // Get setting value
  async get(key, defaultValue = null) {
    const setting = await db.settings.get(key);
    return setting ? setting.value : defaultValue;
  },

  // Set setting value
  async set(key, value) {
    return await db.settings.put({ key, value });
  },

  // Get all settings
  async getAll() {
    const settings = await db.settings.toArray();
    return settings.reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {});
  },

  // Delete setting
  async delete(key) {
    return await db.settings.delete(key);
  },

  // Get default settings
  async getDefaults() {
    return {
      workDuration: await this.get('workDuration', 25),
      shortBreakDuration: await this.get('shortBreakDuration', 5),
      longBreakDuration: await this.get('longBreakDuration', 15),
      sessionsBeforeLongBreak: await this.get('sessionsBeforeLongBreak', 4),
      autoStartBreaks: await this.get('autoStartBreaks', false),
      autoStartWork: await this.get('autoStartWork', false),
      soundEnabled: await this.get('soundEnabled', true)
    };
  }
};

export default db;
