import React, { useState, useEffect } from 'react';
import { labTestApi } from '../../services/labTestApi';
import { Clipboard, ShieldAlert } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const LabTests: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await labTestApi.listOrders();
        setOrders(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const columns = [
    { header: 'Ordered Date', accessor: (o: any) => new Date(o.ordered_date).toLocaleDateString() },
    { header: 'Test Name', accessor: (o: any) => <strong>{o.test_name}</strong> },
    { header: 'Doctor', accessor: (o: any) => o.doctor_name },
    { header: 'Status', accessor: (o: any) => <span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span> },
    { header: 'Lab Finding Summary', accessor: (o: any) => o.result?.findings_summary || 'Awaiting Lab Results' }
  ];

  if (loading) return <LoadingState message="Loading lab diagnostic logs..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Lab Reports & Diagnostics</h2>
          <p>Monitor status of lab tests, specimens collection, and clinical results summaries.</p>
        </div>
      </div>

      <DataTable
        data={orders}
        columns={columns}
        emptyMessage="No laboratory test orders found in your directory."
      />
    </div>
  );
};
export default LabTests;
