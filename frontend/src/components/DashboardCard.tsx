import React from 'react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description?: string;
  onClick?: () => void;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, icon, description, onClick }) => {
  return (
    <div className={`card-summary ${onClick ? 'clickable' : ''}`} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="card-summary-info">
        <h3>{title}</h3>
        <p>{value}</p>
        {description && <span style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.25rem', display: 'block' }}>{description}</span>}
      </div>
      <div className="card-summary-icon">
        {icon}
      </div>
    </div>
  );
};
export default DashboardCard;
