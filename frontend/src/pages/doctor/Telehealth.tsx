import React, { useState, useEffect } from 'react';
import { telehealthApi } from '../../services/telehealthApi';
import { Video, VideoOff, Play, Pause, FileText } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const Telehealth: React.FC = () => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<any>(null);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const data = await telehealthApi.list();
      setSessions(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleStartRoom = (sess: any) => {
    setActiveSession(sess);
  };

  const columns = [
    { header: 'Appt Code', accessor: (s: any) => s.appointment_code },
    { header: 'Patient Name', accessor: (s: any) => s.patient_name },
    { header: 'Status', accessor: (s: any) => <span className={`badge badge-${s.status.toLowerCase()}`}>{s.status}</span> }
  ];

  if (loading && sessions.length === 0) return <LoadingState message="Connecting virtual server..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Virtual Telehealth Hub</h2>
          <p>Consult with patients remotely in mock audio-video call rooms with note taking dashboards.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: activeSession ? '3fr 2fr' : '1fr', gap: '2rem' }}>
        
        {/* Telehealth list */}
        <DataTable
          title="Telehealth Bookings List"
          data={sessions}
          columns={columns}
          actions={(s) => (
            <button className="btn btn-primary btn-sm" onClick={() => handleStartRoom(s)}>
              <Video size={14} /> Open Consultation Room
            </button>
          )}
          emptyMessage="No telehealth slots configured."
        />

        {/* Video Call box */}
        {activeSession && (
          <div style={{ background: '#0f172a', borderRadius: '10px', overflow: 'hidden', color: '#fff', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '340px', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>LIVE CONSULTATION ACTIVE</span>
              <button className="btn btn-sm btn-danger" onClick={() => setActiveSession(null)}>Close Room</button>
            </div>
            
            <div style={{ textAlign: 'center', margin: '2rem 0' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', border: '2px solid #0284c7' }}>
                <Video size={36} style={{ color: '#0284c7' }} />
              </div>
              <h4>Room Link: <a href={activeSession.meeting_link} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>Virtual Call Server Hub</a></h4>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.5rem' }}>Patient: <strong>{activeSession.patient_name}</strong> | Consultation: <strong>{activeSession.appointment_code}</strong></p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>Real-time consultation meeting note-pad</label>
              <textarea className="form-control" rows={3} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#fff' }} placeholder="Log diagnostics, clinical notes or medication comments..." />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default Telehealth;
