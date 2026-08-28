import React, { useState, useEffect } from 'react';
import { billingApi } from '../../services/billingApi';
import { CreditCard, DollarSign } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const Billing: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const data = await billingApi.list();
      setInvoices(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handlePay = async (id: number, total: number) => {
    if (window.confirm(`Process mock payment of $${total}?`)) {
      try {
        await billingApi.recordPayment(id, total, 'CARD');
        fetchInvoices();
      } catch (e) {
        alert("Payment failed.");
      }
    }
  };

  const columns = [
    { header: 'Invoice Number', accessor: (i: any) => <span style={{ fontFamily: 'monospace' }}>{i.invoice_number}</span> },
    { header: 'Due Date', accessor: (i: any) => i.due_date },
    { header: 'Amount Due', accessor: (i: any) => <strong>${i.total_amount}</strong> },
    { header: 'Status', accessor: (i: any) => <span className={`badge ${i.status === 'PAID' ? 'badge-completed' : 'badge-cancelled'}`}>{i.status}</span> },
  ];

  if (loading) return <LoadingState message="Loading billing statements..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Invoices & Billing</h2>
          <p>Track consulting charges, invoice due dates, and record mock payments.</p>
        </div>
      </div>

      <DataTable
        data={invoices}
        columns={columns}
        actions={(i) => (
          <>
            {i.status !== 'PAID' && (
              <button className="btn btn-primary btn-sm" onClick={() => handlePay(i.id, Number(i.total_amount))}>
                <CreditCard size={14} /> Pay Now
              </button>
            )}
          </>
        )}
        emptyMessage="No billing invoices found."
      />
    </div>
  );
};
export default Billing;
