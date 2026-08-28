import React, { useState, useEffect } from 'react';
import { BrainCircuit, Play, CheckCircle2, History, AlertTriangle, RefreshCw } from 'lucide-react';
import { mlApi } from '../../services/mlApi';
import DataTable, { Column } from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const MLManager: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchMLLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await mlApi.listPredictionLogs();
      setLogs(data);
    } catch (e) {
      setError('Failed to fetch prediction logs from the database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMLLogs();
  }, []);

  const handleTrainModels = async () => {
    setTraining(true);
    setMessage('');
    setError('');
    try {
      const res = await mlApi.trainModels();
      setMessage(res.message);
      fetchMLLogs();
    } catch (err: any) {
      setError('Model retraining failed: ' + (err?.message || 'Check backend logs.'));
    } finally {
      setTraining(false);
    }
  };

  const columns: Column<any>[] = [
    {
      header: 'Prediction ID',
      accessor: (l) => <span style={{ fontFamily: 'monospace' }}>{l.id}</span>,
      style: { width: '80px' }
    },
    {
      header: 'Prediction Type',
      accessor: (l) => <strong>{l.prediction_type.replace('_', ' ')}</strong>,
      style: { width: '180px' }
    },
    {
      header: 'Inference Input Parameters',
      accessor: (l) => (
        <div style={{ fontSize: '0.8rem', fontFamily: 'monospace', backgroundColor: '#f1f5f9', padding: '0.35rem 0.5rem', borderRadius: '4px', maxWidth: '340px', overflowX: 'auto' }}>
          {JSON.stringify(l.input_features)}
        </div>
      )
    },
    {
      header: 'Model Output',
      accessor: (l) => (
        <div style={{ fontSize: '0.8rem', fontFamily: 'monospace', backgroundColor: '#ecfdf5', color: '#065f46', padding: '0.35rem 0.5rem', borderRadius: '4px' }}>
          {JSON.stringify(l.prediction_output)}
        </div>
      )
    },
    {
      header: 'Timestamp',
      accessor: (l) => new Date(l.created_at).toLocaleString(),
      style: { width: '180px' }
    }
  ];

  if (loading && logs.length === 0) return <LoadingState message="Loading ML logs and configurations..." />;

  return (
    <div className="ml-manager-page">
      <div className="page-header">
        <div className="page-title">
          <h2>ML Model Control Panel</h2>
          <p>Retrain waiting-time, cancellation risk, and queue-load estimators on demand.</p>
        </div>
      </div>

      {message && (
        <div style={{ backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', color: '#15803d', padding: '1rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {error && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '1rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {/* Models Status and train trigger */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        
        {/* ML Status Card */}
        <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BrainCircuit size={20} style={{ color: 'var(--primary-color)' }} /> Serialized Estimators Status
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.625rem' }}>
              <div>
                <strong>Waiting-Time Predictor (Random Forest Regressor)</strong>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Estimates patient waiting times in queue based on caseloads.</span>
              </div>
              <span className="badge badge-completed">Trained & Active</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.625rem' }}>
              <div>
                <strong>Cancellation Risk Classifier (Random Forest Classifier)</strong>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Calculates cancellation/no-show probabilities for bookings.</span>
              </div>
              <span className="badge badge-completed">Trained & Active</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Queue-Load Forecaster (Linear Ridge Regressor)</strong>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Forecasts daily patient counts based on calendar and active staff.</span>
              </div>
              <span className="badge badge-completed">Trained & Active</span>
            </div>
          </div>
        </div>

        {/* Trigger Training Card */}
        <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1.5rem', boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '1rem', borderLeft: '5px solid var(--primary-color)' }}>
          <BrainCircuit size={40} style={{ color: 'var(--primary-color)' }} />
          <h4 style={{ fontWeight: 700, fontSize: '1.1rem', textAlign: 'center' }}>Model Pipelines Retraining</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Triggers manual dataset synchronization and pipeline training inside the Django task scheduler.
          </p>
          <button 
            className="btn btn-primary btn-block" 
            onClick={handleTrainModels} 
            disabled={training}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
          >
            {training ? (
              <>
                <RefreshCw className="spinner" size={16} /> Retraining models...
              </>
            ) : (
              <>
                <Play size={16} /> Train Models
              </>
            )}
          </button>
        </div>
      </div>

      {/* Logs table */}
      <div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={18} /> Prediction Inference Logs
        </h3>
        <DataTable
          data={logs}
          columns={columns}
          emptyMessage="No predictions logged in the database yet."
        />
      </div>
    </div>
  );
};
export default MLManager;
