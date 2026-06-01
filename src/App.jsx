import { useState, useEffect } from 'react'
import Timer from './components/Timer/Timer'
import TaskList from './components/Tasks/TaskList'
import TaskForm from './components/Tasks/TaskForm'
import { AppProvider } from './context/AppContext'
import { useAppContext } from './context/AppContext'

function AppContent() {
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const { state, actions } = useAppContext()

  const handleAddTask = () => {
    setEditingTask(null)
    setShowTaskForm(true)
  }

  const handleEditTask = (task) => {
    setEditingTask(task)
    setShowTaskForm(true)
  }

  const handleTaskSubmit = (taskData) => {
    if (editingTask) {
      actions.updateTask(editingTask.id, taskData)
    } else {
      actions.addTask(taskData)
    }
    setShowTaskForm(false)
    setEditingTask(null)
  }

  const handleDeleteTask = (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      actions.deleteTask(taskId)
    }
  }

  const handleCompleteTask = (taskId, completed) => {
    actions.completeTask(taskId, completed)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger shortcuts if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      switch (e.key.toLowerCase()) {
        case 'n':
          e.preventDefault()
          handleAddTask()
          break
        case 'escape':
          if (showTaskForm) {
            setShowTaskForm(false)
            setEditingTask(null)
          }
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showTaskForm])

  return (
    <div className="min-h-screen bg-gradient-to-br from-pomodoro-background to-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-pomodoro-text mb-2">
            Pomodoro Time Manager
          </h1>
          <p className="text-pomodoro-text-light">
            Focus better, work smarter, achieve more
          </p>
        </header>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Timer Section */}
          <div className="lg:col-span-1">
            <div className="card">
              <Timer />
            </div>
          </div>

          {/* Tasks Section */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-pomodoro-text">
                  Tasks
                </h2>
                <button
                  onClick={handleAddTask}
                  className="btn-primary text-sm"
                  aria-label="Add new task (Press N)"
                >
                  + Add Task
                </button>
              </div>

              {/* Task Form Modal */}
              {showTaskForm && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-medium mb-4">
                    {editingTask ? 'Edit Task' : 'Add New Task'}
                  </h3>
                  <TaskForm
                    onSubmit={handleTaskSubmit}
                    initialData={editingTask}
                    onCancel={() => {
                      setShowTaskForm(false)
                      setEditingTask(null)
                    }}
                  />
                </div>
              )}

              {/* Task List */}
              <TaskList
                tasks={state.tasks}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onComplete={handleCompleteTask}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-pomodoro-text-light text-sm">
          <p>
            Keyboard shortcuts: <kbd className="px-2 py-1 bg-gray-100 rounded">Space</kbd> Start/Pause •{' '}
            <kbd className="px-2 py-1 bg-gray-100 rounded">R</kbd> Reset •{' '}
            <kbd className="px-2 py-1 bg-gray-100 rounded">N</kbd> New Task
          </p>
        </footer>
      </div>
    </div>
  )
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}

export default App