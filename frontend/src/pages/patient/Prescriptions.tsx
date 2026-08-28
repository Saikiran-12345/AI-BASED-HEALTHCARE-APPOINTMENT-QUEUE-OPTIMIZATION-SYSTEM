import React, { useState, useEffect } from 'react';
import { prescriptionApi } from '../../services/prescriptionApi';
import { Pill, Activity } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const Prescriptions: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const data = await prescriptionApi.list();
        setPrescriptions(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, []);

  const columns = [
    { header: 'Medication', accessor: (p: any) => <strong>{p.medication_name}</strong> },
    { header: 'Dosage', accessor: (p: any) => p.dosage },
    { header: 'Frequency', accessor: (p: any) => p.frequency },
    { header: 'Duration', accessor: (p: any) => p.duration },
    { header: 'Prescribing Doctor', accessor: (p: any) => p.doctor_name },
    { header: 'Instructions', accessor: (p: any) => p.instructions || 'N/A' },
  ];

  if (loading) return <LoadingState message="Loading your prescriptions..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Active Prescriptions</h2>
          <p>Review active medications, refills allowed, and dosage instructions.</p>
        </div>
      </div>

      <DataTable
        data={prescriptions}
        columns={columns}
        emptyMessage="No prescriptions written for you."
      />
    </div>
  );
};
export default Prescriptions;
