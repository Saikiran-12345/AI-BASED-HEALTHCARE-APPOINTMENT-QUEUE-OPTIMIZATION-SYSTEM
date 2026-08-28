import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ 
  message = 'An unexpected error occurred while fetching information.', 
  onRetry 
}) => {
  return (
    <div style={{ padding: '3rem 2rem', textAlign: 'center', backgroundColor: '#fff', border: '1px solid #fecaca', borderRadius: '8px' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#fee2e2', color: '#dc2626', marginBottom: '1rem' }}>
        <AlertCircle size={28} />
      </div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#991b1b', marginBottom: '0.5rem' }}>Fetch Failed</h3>
      <p style={{ color: '#7f1d1d', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>{message}</p>
      {onRetry && (
        <button className="btn btn-primary btn-sm" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
};
export default ErrorState;
