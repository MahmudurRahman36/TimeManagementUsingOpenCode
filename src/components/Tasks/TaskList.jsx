import TaskItem from './TaskItem';

export default function TaskList({ tasks, onEdit, onDelete, onComplete }) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="w-16 h-16 mb-4 rounded-full bg-pomodoro-work/10 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-pomodoro-work"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-pomodoro-text">No tasks yet</h3>
        <p className="mt-1 text-sm text-pomodoro-text-light">
          Add your first task to start tracking your pomodoros.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3" role="list" aria-label="Task list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onComplete={onComplete}
        />
      ))}
    </ul>
  );
}
