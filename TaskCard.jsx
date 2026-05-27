import React from 'react';
import { Calendar, Edit3, Trash2, CheckCircle2, Circle, ArrowRight, ArrowLeft } from 'lucide-react';

const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
  const { id, title, description, status, priority, due_date, category } = task;

  // Determine if task is overdue
  const todayStr = new Date().toISOString().split('T')[0];
  const isOverdue = status !== 'completed' && due_date && due_date < todayStr;

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', id.toString());
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleToggleComplete = () => {
    const newStatus = status === 'completed' ? 'todo' : 'completed';
    onStatusChange(id, newStatus);
  };

  const handleAdvanceStatus = () => {
    if (status === 'todo') onStatusChange(id, 'inprogress');
    else if (status === 'inprogress') onStatusChange(id, 'completed');
  };

  const handleRegressStatus = () => {
    if (status === 'completed') onStatusChange(id, 'inprogress');
    else if (status === 'inprogress') onStatusChange(id, 'todo');
  };

  // Format date nicely
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div 
      className={`task-card ${status}`} 
      draggable
      onDragStart={handleDragStart}
    >
      <div className="task-card-header">
        <span className="task-category-pill">{category}</span>
        <span className={`task-priority-badge ${priority}`}>{priority}</span>
      </div>

      <div className="task-card-title">{title}</div>
      
      {description && <div className="task-card-desc">{description}</div>}

      <div className="task-card-footer">
        <div className={`task-date ${isOverdue ? 'overdue' : ''}`}>
          <Calendar size={13} />
          <span>{due_date ? `${formatDate(due_date)}${isOverdue ? ' (Overdue)' : ''}` : 'No date'}</span>
        </div>

        <div className="task-actions-box">
          {/* Quick complete */}
          <button 
            className={`action-icon-btn ${status === 'completed' ? 'check' : ''}`}
            onClick={handleToggleComplete}
            title={status === 'completed' ? 'Mark Active' : 'Mark Completed'}
          >
            {status === 'completed' ? <CheckCircle2 size={15} /> : <Circle size={15} />}
          </button>

          {/* Quick status regression */}
          {status !== 'todo' && (
            <button 
              className="action-icon-btn"
              onClick={handleRegressStatus}
              title="Move backward"
            >
              <ArrowLeft size={15} />
            </button>
          )}

          {/* Quick status advancement */}
          {status !== 'completed' && (
            <button 
              className="action-icon-btn"
              onClick={handleAdvanceStatus}
              title="Move forward"
            >
              <ArrowRight size={15} />
            </button>
          )}

          {/* Edit */}
          <button 
            className="action-icon-btn"
            onClick={() => onEdit(task)}
            title="Edit Task"
          >
            <Edit3 size={15} />
          </button>

          {/* Delete */}
          <button 
            className="action-icon-btn delete"
            onClick={() => {
              if (window.confirm('Delete this task?')) {
                onDelete(id);
              }
            }}
            title="Delete Task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
