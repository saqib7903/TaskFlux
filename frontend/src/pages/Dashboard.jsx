import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';

function Dashboard() {
  const { user, logout } = useAuth();
  const { tasks, loading, createTask, updateTask, deleteTask } = useTasks();

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // Null for create, Task object for edit
  const [modalTitle, setModalTitle] = useState('');
  const [modalDesc, setModalDesc] = useState('');
  const [modalStage, setModalStage] = useState('Todo');
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  // Handle opening modal for creation
  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setModalTitle('');
    setModalDesc('');
    setModalStage('Todo');
    setModalError('');
    setIsModalOpen(true);
  };

  // Handle opening modal for editing
  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setModalTitle(task.title);
    setModalDesc(task.description);
    setModalStage(task.stage);
    setModalError('');
    setIsModalOpen(true);
  };

  // Handle modal submit
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!modalTitle || modalTitle.trim() === '') {
      setModalError('Title is required to save.');
      return;
    }

    setIsSaving(true);
    try {
      if (editingTask) {
        // Edit flow
        await updateTask(editingTask._id, {
          title: modalTitle,
          description: modalDesc,
          stage: modalStage,
        });
      } else {
        // Create flow
        await createTask({
          title: modalTitle,
          description: modalDesc,
          stage: modalStage,
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      setModalError(err.message || 'Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Move task status directly
  const handleMoveStage = async (task, direction) => {
    const stages = ['Todo', 'In Progress', 'Done'];
    const currentIndex = stages.indexOf(task.stage);
    let nextIndex = currentIndex + direction;

    if (nextIndex >= 0 && nextIndex < stages.length) {
      await updateTask(task._id, { stage: stages[nextIndex] });
    }
  };

  // Format creation Date
  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Group tasks by their current stage
  const getTasksByStage = (stage) => {
    return tasks.filter((t) => t.stage === stage);
  };

  // Render a column
  const renderColumn = (stageKey, title, className) => {
    const columnTasks = getTasksByStage(stageKey);

    return (
      <div className={`board-column ${className}`}>
        <div className="column-header">
          <div className="column-title-group">
            <span className="column-dot"></span>
            <h3 className="column-title">{title}</h3>
          </div>
          <span className="column-badge">{columnTasks.length}</span>
        </div>

        <div className="task-list">
          {loading ? (
            <div className="shimmer-wrapper">
              <div className="shimmer-card"></div>
              <div className="shimmer-card" style={{ animationDelay: '0.2s' }}></div>
            </div>
          ) : columnTasks.length === 0 ? (
            <div className="empty-column-msg">
              <span className="empty-icon">📁</span>
              <p>No tasks yet</p>
            </div>
          ) : (
            columnTasks.map((task) => (
              <div key={task._id} className="task-card">
                <div className="task-card-header">
                  <h4 className="task-card-title">{task.title}</h4>
                </div>
                {task.description && (
                  <p className="task-card-desc">{task.description}</p>
                )}
                
                <div className="task-card-footer">
                  <span className="task-card-date">
                    {formatDate(task.createdAt)}
                  </span>
                  
                  <div className="task-card-actions">
                    {/* Move controls */}
                    <div className="status-shifter">
                      {task.stage !== 'Todo' && (
                        <button
                          onClick={() => handleMoveStage(task, -1)}
                          className="shift-btn"
                          title="Move to previous stage"
                        >
                          ←
                        </button>
                      )}
                      {task.stage !== 'Done' && (
                        <button
                          onClick={() => handleMoveStage(task, 1)}
                          className="shift-btn"
                          title="Move to next stage"
                        >
                          →
                        </button>
                      )}
                    </div>

                    {/* Edit */}
                    <button
                      onClick={() => handleOpenEditModal(task)}
                      className="action-icon-btn"
                      title="Edit task details"
                    >
                      ✏️
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => {
                        if (window.confirm('Delete this task?')) {
                          deleteTask(task._id);
                        }
                      }}
                      className="action-icon-btn delete-btn"
                      title="Delete task"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="app-container">
      {/* Top Header Navbar */}
      <header className="navbar">
        <div className="logo-container">
          <div className="logo-icon">⚡</div>
          <h1 className="logo-text">TaskFlux</h1>
        </div>
        <div className="nav-links">
          <span className="nav-user-info">
            Logged in as <span className="nav-username">{user?.name}</span>
          </span>
          <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
            Logout
          </button>
        </div>
      </header>

      {/* Workspace Dashboard */}
      <main className="dashboard-wrapper">
        <div className="dashboard-header">
          <div>
            <h2 className="welcome-msg">Workspace Board</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Track tasks, update stages, and manage workload seamlessly.
            </p>
          </div>
          <button onClick={handleOpenCreateModal} className="btn btn-primary">
            ➕ Add Task
          </button>
        </div>

        {/* Board Columns Layout */}
        <section className="board-container">
          {renderColumn('Todo', 'To Do', 'todo')}
          {renderColumn('In Progress', 'In Progress', 'progress')}
          {renderColumn('Done', 'Done', 'done')}
        </section>
      </main>

      {/* Custom Modal overlay for Create / Edit tasks */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingTask ? 'Edit Task Details' : 'Create New Task'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="modal-close">
                &times;
              </button>
            </div>

            {modalError && (
              <div className="alert alert-danger">
                <span>⚠️</span> {modalError}
              </div>
            )}

            <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="task-title">Task Title</label>
                <input
                  id="task-title"
                  type="text"
                  className="form-input"
                  placeholder="What needs to be done?"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="task-desc">Task Description (Optional)</label>
                <textarea
                  id="task-desc"
                  className="form-input"
                  rows="4"
                  placeholder="Provide context, notes, or sub-steps..."
                  value={modalDesc}
                  onChange={(e) => setModalDesc(e.target.value)}
                  style={{ resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="task-stage">Stage Column</label>
                <select
                  id="task-stage"
                  className="form-input"
                  value={modalStage}
                  onChange={(e) => setModalStage(e.target.value)}
                  style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                >
                  <option value="Todo">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
