import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalizedStatus = status ? status.toLowerCase().replace(' ', '_') : '';
  
  return (
    <span className={`badge badge-${normalizedStatus}`}>
      {status ? status.replace('_', ' ') : 'N/A'}
    </span>
  );
};
export default StatusBadge;
