import { useState, useEffect } from 'react';

const INITIAL_STATE = { title: '', estimatedPomodoros: 1 };

export default function TaskForm({ onSubmit, initialData }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        estimatedPomodoros: initialData.estimatedPomodoros || 1,
      });
    }
  }, [initialData]);

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Task title is required';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Task title must be 100 characters or less';
    }
    if (!Number.isInteger(formData.estimatedPomodoros) || formData.estimatedPomodoros < 1) {
      newErrors.estimatedPomodoros = 'Must be at least 1 pomodoro';
    } else if (formData.estimatedPomodoros > 20) {
      newErrors.estimatedPomodoros = 'Maximum 20 pomodoros per task';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'estimatedPomodoros' ? parseInt(value, 10) || 1 : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ ...formData, title: formData.title.trim() });
      if (!initialData) {
        setFormData(INITIAL_STATE);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Title field */}
      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-pomodoro-text mb-1.5">
          Task Title
        </label>
        <input
          id="task-title"
          name="title"
          type="text"
          value={formData.title}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="What are you working on?"
          required
          aria-required="true"
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? 'task-title-error' : undefined}
          className={`input-field ${errors.title ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {errors.title && (
          <p id="task-title-error" className="mt-1.5 text-xs text-red-500" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      {/* Pomodoros field */}
      <div>
        <label htmlFor="task-pomodoros" className="block text-sm font-medium text-pomodoro-text mb-1.5">
          Estimated Pomodoros
        </label>
        <input
          id="task-pomodoros"
          name="estimatedPomodoros"
          type="number"
          min="1"
          max="20"
          value={formData.estimatedPomodoros}
          onChange={handleChange}
          aria-required="true"
          aria-invalid={!!errors.estimatedPomodoros}
          aria-describedby={errors.estimatedPomodoros ? 'task-pomodoros-error' : undefined}
          className={`input-field w-28 ${errors.estimatedPomodoros ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {errors.estimatedPomodoros && (
          <p id="task-pomodoros-error" className="mt-1.5 text-xs text-red-500" role="alert">
            {errors.estimatedPomodoros}
          </p>
        )}
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Saving...
          </>
        ) : initialData ? (
          'Update Task'
        ) : (
          'Add Task'
        )}
      </button>
    </form>
  );
}
