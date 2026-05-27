import React from 'react';
import { CheckCircle2, Circle, AlertCircle, BarChart3 } from 'lucide-react';

const StatsPanel = ({ tasks = [] }) => {
  const total = tasks.length;
  
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = tasks.filter(t => t.status === 'todo' || t.status === 'inprogress').length;
  
  // Calculate overdue tasks
  const todayStr = new Date().toISOString().split('T')[0];
  const overdue = tasks.filter(t => {
    return t.status !== 'completed' && t.due_date && t.due_date < todayStr;
  }).length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="stats-panel-container">
      {/* Total Card */}
      <div className="stat-card total">
        <div className="stat-info">
          <p>Total Tasks</p>
          <h3>{total}</h3>
        </div>
        <div className="stat-icon-box">
          <BarChart3 size={24} />
        </div>
      </div>

      {/* Pending Card */}
      <div className="stat-card pending">
        <div className="stat-info">
          <p>Active Pending</p>
          <h3>{pending}</h3>
        </div>
        <div className="stat-icon-box">
          <Circle size={24} />
        </div>
      </div>

      {/* Completed Card */}
      <div className="stat-card completed">
        <div className="stat-info">
          <p>Completed ({completionRate}%)</p>
          <h3>{completed}</h3>
        </div>
        <div className="stat-icon-box">
          <CheckCircle2 size={24} />
        </div>
      </div>

      {/* Overdue Card */}
      <div className="stat-card overdue">
        <div className="stat-info">
          <p>Overdue Tasks</p>
          <h3>{overdue}</h3>
        </div>
        <div className="stat-icon-box">
          <AlertCircle size={24} />
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;
