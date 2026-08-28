import React from 'react';

interface ChartCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({ title, description, children }) => {
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)', marginBottom: '1.5rem' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>{title}</h3>
        {description && <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>{description}</p>}
      </div>
      <div style={{ width: '100%', height: '300px', minHeight: '300px' }}>
        {children}
      </div>
    </div>
  );
};
export default ChartCard;
