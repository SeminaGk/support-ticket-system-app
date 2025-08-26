import React from 'react';
import { BarChart3, Clock, CheckCircle2, AlertCircle, TrendingUp, Play } from 'lucide-react';

function Statistics({ stats }) {
  const statItems = [
    {
      key: 'total',
      label: 'Total Tickets',
      value: stats.total,
      icon: BarChart3,
      color: '#22c55e'
    },
    {
      key: 'open',
      label: 'Open',
      value: stats.open,
      icon: AlertCircle,
      color: '#3b82f6'
    },
    {
      key: 'inProgress',
      label: 'In Progress',
      value: stats.inProgress,
      icon: Play,
      color: '#f59e0b'
    },
    {
      key: 'resolved',
      label: 'Resolved',
      value: stats.resolved,
      icon: CheckCircle2,
      color: '#10b981'
    }
  ];

  return (
    <div className="statistics-container">
      <div className="stats-grid">
        {statItems.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.key} className="stat-card">
              <div className="stat-icon" style={{ color: stat.color }}>
                <Icon size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-value" style={{ color: stat.color }}>
                  {stat.value}
                </div>
                <div className="stat-label">
                  {stat.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Statistics;