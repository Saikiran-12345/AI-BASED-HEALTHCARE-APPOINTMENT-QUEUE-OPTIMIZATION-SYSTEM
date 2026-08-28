import React, { useState, useEffect } from 'react';
import { medicalRecordApi } from '../../services/medicalRecordApi';
import { ClipboardList, Plus, FileText } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';
import Modal from '../../components/Modal';

export const MedicalRecords: React.FC = () => {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await medicalRecordApi.list();
      setRecords(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleOpenDetail = (rec: any) => {
    setSelectedRecord(rec);
    setShowDetail(true);
  };

  const columns = [
    { header: 'Date', accessor: (r: any) => new Date(r.created_at).toLocaleDateString() },
    { header: 'Doctor', accessor: (r: any) => r.doctor_name },
    { header: 'Diagnosis', accessor: (r: any) => <strong>{r.diagnosis}</strong> },
  ];

  if (loading) return <LoadingState message="Loading medical records..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Clinical Medical Records</h2>
          <p>View your diagnoses, symptom logs, and treatment prescriptions history.</p>
        </div>
      </div>

      <DataTable
        data={records}
        columns={columns}
        actions={(r) => (
          <button className="btn btn-outline btn-sm" onClick={() => handleOpenDetail(r)}>
            <FileText size={14} /> View Details
          </button>
        )}
        emptyMessage="No clinical records in your folder."
      />

      <Modal isOpen={showDetail} onClose={() => setShowDetail(false)} title="Clinical Record Details">
        {selectedRecord && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.925rem' }}>
            <div>
              <strong>Diagnosing Physician:</strong> {selectedRecord.doctor_name}
            </div>
            <div>
              <strong>Diagnosis:</strong> <span style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>{selectedRecord.diagnosis}</span>
            </div>
            <div>
              <strong>Symptom Notes:</strong>
              <p style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', marginTop: '0.25rem' }}>{selectedRecord.symptoms}</p>
            </div>
            <div>
              <strong>Treatment Plan:</strong>
              <p style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', marginTop: '0.25rem' }}>{selectedRecord.treatment_plan}</p>
            </div>
            {selectedRecord.notes && (
              <div>
                <strong>Additional Clinical Notes:</strong>
                <p style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', marginTop: '0.25rem' }}>{selectedRecord.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
export default MedicalRecords;
