import React, { useState, useEffect } from 'react';
import { referralApi } from '../../services/referralApi';
import { Navigation } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const Referrals: React.FC = () => {
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReferrals = async () => {
      try {
        const data = await referralApi.list();
        setReferrals(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchReferrals();
  }, []);

  const columns = [
    { header: 'Referral Date', accessor: (r: any) => new Date(r.created_at).toLocaleDateString() },
    { header: 'From Doctor', accessor: (r: any) => r.from_doctor_name },
    { header: 'To Doctor / Specialty', accessor: (r: any) => `${r.to_doctor_name} (${r.department_name})` },
    { header: 'Referral Reason Notes', accessor: (r: any) => r.reason },
    { header: 'Status', accessor: (r: any) => <span className={`badge badge-${r.status.toLowerCase()}`}>{r.status}</span> },
  ];

  if (loading) return <LoadingState message="Loading referrals directory..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Internal Physician Referrals</h2>
          <p>Track clinical referrals requested by your family doctor to other specialized clinics.</p>
        </div>
      </div>

      <DataTable
        data={referrals}
        columns={columns}
        emptyMessage="No physician referral letters written."
      />
    </div>
  );
};
export default Referrals;
