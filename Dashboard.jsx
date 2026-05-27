import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import StatsPanel from './StatsPanel';
import TaskBoard from './TaskBoard';
import TaskModal from './TaskModal';
import { 
  Plus, LogOut, Grid, List, Search, Filter, 
  Calendar, CheckCircle, Clock, Trash2, Edit3, ShieldAlert
} from 'lucide-react';

const Dashboard = () => {
  const { user, token, logout, updateProfile, API_URL } = useAuth();
  const socket = useSocket();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  // Custom Controls State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewType, setViewType] = useState('board'); // 'board' or 'list'
  
  // Sync status indicator
  const [isSynced, setIsSynced] = useState(false);

  // Avatar Options
  const avatarSeeds = ['Dharshan', 'Zenith', 'Aura', 'Rocket', 'Shadow', 'Matrix', 'Cyber', 'Neon'];

  // Fetch all tasks initially
  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  // Real-time synchronization via WebSockets
  useEffect(() => {
    if (!socket) return;

    setIsSynced(true);

    const handleTaskChange = ({ action, task }) => {
      console.log('Realtime Event received:', action, task);
      if (action === 'create') {
        setTasks(prev => {
          // Prevent duplicates in state
          if (prev.some(t => t.id === task.id)) return prev;
          return [task, ...prev];
        });
      } else if (action === 'update') {
        setTasks(prev => prev.map(t => t.id === task.id ? task : t));
      } else if (action === 'delete') {
        setTasks(prev => prev.filter(t => t.id !== task.id));
      }
    };

    socket.on('task_change', handleTaskChange);

    return () => {
      socket.off('task_change', handleTaskChange);
    };
  }, [socket]);

  // Task Actions REST integrations
  const handleCreateOrUpdateTask = async (taskData) => {
    const isEdit = !!taskData.id;
    const url = isEdit ? `${API_URL}/tasks/${taskData.id}` : `${API_URL}/tasks`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(taskData)
      });

      if (response.ok) {
        const savedTask = await response.json();
        
        // Optimistic UI updates (websockets will also sync, but local update is instant)
        if (isEdit) {
          setTasks(prev => prev.map(t => t.id === savedTask.id ? savedTask : t));
        } else {
          setTasks(prev => [savedTask, ...prev]);
        }
        
        setIsModalOpen(false);
        setEditingTask(null);
      } else {
        const data = await response.json();
        alert(data.message || 'Error saving task');
      }
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setTasks(prev => prev.filter(t => t.id !== taskId));
      } else {
        const data = await response.json();
        alert(data.message || 'Error deleting task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    // Locate target task
    const taskToUpdate = tasks.find(t => t.id === taskId);
    if (!taskToUpdate) return;

    const updatedData = { ...taskToUpdate, status: newStatus };

    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleAvatarChange = async (seed) => {
    try {
      const newAvatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}`;
      await updateProfile(newAvatarUrl);
      setIsProfileOpen(false);
    } catch (error) {
      console.error('Error updating profile avatar:', error);
    }
  };

  // Searching, Filtering & Aggregation
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCategory = selectedCategory === 'All' || task.category === selectedCategory;
    const matchesPriority = selectedPriority === 'All' || task.priority === selectedPriority;
    const matchesStatus = selectedStatus === 'All' || task.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
  });

  return (
    <div className="app-wrapper">
      <div className="dashboard-container">
        
        <div className="dashboard-main">
          {/* Header Block */}
          <header className="dash-header">
            <div className="user-welcome-section">
              <div className="user-avatar-wrapper" onClick={() => setIsProfileOpen(true)}>
                <img 
                  src={user?.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Dharshan'} 
                  alt="User Avatar" 
                  className="user-avatar" 
                />
              </div>
              <div className="welcome-text">
                <h2>Welcome, {user?.username || 'Pilot'}</h2>
                <p>Track your work on the Zenith interface</p>
              </div>
            </div>

            <div className="header-actions">
              {isSynced && (
                <div className="live-sync-indicator">
                  <span className="live-sync-dot"></span>
                  <span>SYNCED</span>
                </div>
              )}
              
              <button 
                className="btn btn-primary" 
                onClick={() => {
                  setEditingTask(null);
                  setIsModalOpen(true);
                }}
              >
                <Plus size={16} />
                <span>New Task</span>
              </button>

              <button className="btn btn-secondary btn-logout" onClick={logout}>
                <LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          </header>

          {/* Stats Analytics Grid */}
          <StatsPanel tasks={tasks} />

          {/* Filters controls bar */}
          <section className="controls-panel">
            <div className="search-box">
              <Search className="search-box-icon" size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Search tasks by details..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-groups">
              <select 
                className="select-filter" 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Personal">Personal</option>
                <option value="Work">Work</option>
                <option value="Urgent">Urgent</option>
                <option value="Study">Study</option>
                <option value="Shopping">Shopping</option>
                <option value="Other">Other</option>
              </select>

              <select 
                className="select-filter" 
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>

              <select 
                className="select-filter" 
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="completed">Completed</option>
              </select>

              <div className="view-toggle-group">
                <button 
                  className={`view-toggle-btn ${viewType === 'board' ? 'active' : ''}`}
                  onClick={() => setViewType('board')}
                >
                  <Grid size={14} />
                  <span>Kanban</span>
                </button>
                <button 
                  className={`view-toggle-btn ${viewType === 'list' ? 'active' : ''}`}
                  onClick={() => setViewType('list')}
                >
                  <List size={14} />
                  <span>List</span>
                </button>
              </div>
            </div>
          </section>

          {/* Active Tasks Views rendering */}
          {loading ? (
            <div className="empty-state" style={{ minHeight: '300px' }}>
              <p>Fetching active tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state" style={{ minHeight: '300px' }}>
              <ShieldAlert className="empty-state-icon" size={36} />
              <h3>No tasks match your criteria</h3>
              <p>Try resetting filters or typing a different search query.</p>
            </div>
          ) : viewType === 'board' ? (
            <TaskBoard 
              tasks={filteredTasks}
              onEdit={(task) => {
                setEditingTask(task);
                setIsModalOpen(true);
              }}
              onDelete={handleDeleteTask}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <div className="list-view-container">
              {filteredTasks.map(task => (
                <div key={task.id} className={`list-item-card ${task.status}`}>
                  <button 
                    className="action-icon-btn check"
                    onClick={() => {
                      const ns = task.status === 'completed' ? 'todo' : 'completed';
                      handleStatusChange(task.id, ns);
                    }}
                  >
                    {task.status === 'completed' ? <CheckCircle size={18} style={{ color: '#10b981' }} /> : <Clock size={18} />}
                  </button>

                  <div className="list-item-main">
                    <div className="list-item-title">{task.title}</div>
                    <div className="list-item-desc">{task.description || 'No description provided.'}</div>
                  </div>

                  <span className="task-category-pill" style={{ justifySelf: 'center' }}>
                    {task.category}
                  </span>

                  <span className={`task-priority-badge ${task.priority}`} style={{ justifySelf: 'center' }}>
                    {task.priority}
                  </span>

                  <div className="task-date" style={{ justifySelf: 'center' }}>
                    <Calendar size={13} />
                    <span>{task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date'}</span>
                  </div>

                  <div className="task-actions-box" style={{ justifySelf: 'end' }}>
                    <button 
                      className="action-icon-btn" 
                      onClick={() => {
                        setEditingTask(task);
                        setIsModalOpen(true);
                      }}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button className="action-icon-btn delete" onClick={() => handleDeleteTask(task.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Task Modal Overlay */}
      <TaskModal 
        isOpen={isModalOpen}
        task={editingTask}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleCreateOrUpdateTask}
      />

      {/* Profile Customize Dialog */}
      {isProfileOpen && (
        <div className="modal-overlay" onClick={() => setIsProfileOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '380px' }}>
            <div className="modal-header">
              <h3>Customize Profile Avatar</h3>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: '16px', textAlign: 'center' }}>
                Select a personalized high-aesthetic avatar from the grid below:
              </p>
              
              <div className="avatar-selection-grid">
                {avatarSeeds.map(seed => {
                  const url = `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}`;
                  const isSelected = user?.avatar === url;
                  return (
                    <img 
                      key={seed}
                      src={url}
                      alt={seed}
                      className={`avatar-option ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleAvatarChange(seed)}
                    />
                  );
                })}
              </div>
            </div>
            <div className="modal-footer" style={{ justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setIsProfileOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
