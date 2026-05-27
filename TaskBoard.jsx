import React from 'react';
import TaskCard from './TaskCard';
import { Inbox } from 'lucide-react';

const TaskBoard = ({ tasks = [], onEdit, onDelete, onStatusChange }) => {
  const columns = [
    { id: 'todo', title: 'To Do', dotClass: 'todo' },
    { id: 'inprogress', title: 'In Progress', dotClass: 'inprogress' },
    { id: 'completed', title: 'Completed', dotClass: 'completed' }
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, columnId) => {
    e.preventDefault();
    const taskIdStr = e.dataTransfer.getData('text/plain');
    if (taskIdStr) {
      const taskId = parseInt(taskIdStr);
      onStatusChange(taskId, columnId);
    }
  };

  return (
    <div className="kanban-board">
      {columns.map(col => {
        const colTasks = tasks.filter(t => t.status === col.id);
        
        return (
          <div 
            key={col.id} 
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="column-header">
              <div className="column-title-box">
                <span className={`column-dot ${col.dotClass}`}></span>
                <h3>{col.title}</h3>
              </div>
              <span className="column-count">{colTasks.length}</span>
            </div>

            <div className="task-cards-list">
              {colTasks.length > 0 ? (
                colTasks.map(task => (
                  <TaskCard 
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                  />
                ))
              ) : (
                <div className="empty-state" style={{ minHeight: '160px', padding: '20px' }}>
                  <Inbox className="empty-state-icon" size={24} />
                  <p style={{ fontSize: '0.82rem' }}>Drop tasks here</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaskBoard;
