import { useState } from 'react';

export default function TaskItem({ task, onEdit, onDelete, onComplete }) {
  const [isHovered, setIsHovered] = useState(false);

  const handleKeyDown = (e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  return (
    <li
      className={`group flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 ${
        task.completed
          ? 'bg-pomodoro-work/5 border-pomodoro-work/20'
          : 'bg-white border-gray-100 hover:border-pomodoro-work/30 hover:shadow-md'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Checkbox */}
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        onClick={() => onComplete(task.id, !task.completed)}
        onKeyDown={(e) => handleKeyDown(e, () => onComplete(task.id, !task.completed))}
        className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-pomodoro-work focus:ring-offset-2 ${
          task.completed
            ? 'bg-pomodoro-work border-pomodoro-work text-white'
            : 'border-gray-300 hover:border-pomodoro-work'
        }`}
      >
        {task.completed && (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Task content */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm font-medium transition-colors duration-200 ${
            task.completed ? 'text-gray-400 line-through' : 'text-pomodoro-text'
          }`}
        >
          {task.title}
        </p>
        <div className="flex items-center gap-1.5 mt-1">
          <svg className="w-3.5 h-3.5 text-pomodoro-work" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-xs text-pomodoro-text-light">
            {task.estimatedPomodoros} pomodoro{task.estimatedPomodoros !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div
        className={`flex items-center gap-1 transition-opacity duration-200 ${
          isHovered ? 'opacity-100' : 'opacity-0 sm:opacity-0'
        } sm:group-hover:opacity-100`}
      >
        <button
          type="button"
          aria-label={`Edit "${task.title}"`}
          onClick={() => onEdit(task)}
          onKeyDown={(e) => handleKeyDown(e, () => onEdit(task))}
          className="p-2 rounded-lg text-pomodoro-text-light hover:text-pomodoro-work hover:bg-pomodoro-work/10 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-pomodoro-work focus:ring-offset-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={`Delete "${task.title}"`}
          onClick={() => onDelete(task.id)}
          onKeyDown={(e) => handleKeyDown(e, () => onDelete(task.id))}
          className="p-2 rounded-lg text-pomodoro-text-light hover:text-red-500 hover:bg-red-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </li>
  );
}
