import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Printer, Download, Search } from 'lucide-react';
import { reportApi } from '../../services/reportApi';
import { doctorApi } from '../../services/doctorApi';
import { departmentApi } from '../../services/departmentApi';
import { DoctorProfile, Department } from '../../types';
import DataTable, { Column } from '../../components/DataTable';
import FilterPanel from '../../components/FilterPanel';
import LoadingState from '../../components/LoadingState';

export const SystemReports: React.FC = () => {
  const [reportType, setReportType] = useState<'appointment' | 'queue' | 'workload' | 'cancellation'>('appointment');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [reportData, setReportData] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [fetchingFilters, setFetchingFilters] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFilters = async () => {
      setFetchingFilters(true);
      try {
        const docData = await doctorApi.listProfiles();
        setDoctors(docData);
        const deptData = await departmentApi.list();
        setDepartments(deptData);
      } catch (e) {
        console.error(e);
      } finally {
        setFetchingFilters(false);
      }
    };
    fetchFilters();
  }, []);

  const handleGenerateReport = async () => {
    setLoading(true);
    setError('');
    setReportData([]);
    try {
      const res = await reportApi.exportReport({
        type: reportType,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        doctor: doctorFilter ? Number(doctorFilter) : undefined,
        department: deptFilter || undefined
      });
      setReportData(res.data);
    } catch (err: any) {
      setError(err?.message || 'Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getColumns = (): Column<any>[] => {
    if (reportType === 'appointment') {
      return [
        { header: 'Appt ID', accessor: (d) => <strong style={{ fontFamily: 'monospace' }}>{d.appointment_id}</strong> },
        { header: 'Patient Name', accessor: (d) => d.patient_name },
        { header: 'Doctor', accessor: (d) => d.doctor_name },
        { header: 'Department', accessor: (d) => d.department_name },
        { header: 'Schedule Slot', accessor: (d) => `${d.date} ${d.time}` },
        { header: 'Type', accessor: (d) => d.type },
        { header: 'Status', accessor: (d) => <span className={`badge badge-${d.status.toLowerCase().replace(' ', '_')}`}>{d.status}</span> }
      ];
    } else if (reportType === 'queue') {
      return [
        { header: 'Queue ID', accessor: (d) => <strong style={{ fontFamily: 'monospace' }}>{d.queue_id}</strong> },
        { header: 'Queue Number', accessor: (d) => d.queue_number },
        { header: 'Patient Name', accessor: (d) => d.patient_name },
        { header: 'Doctor', accessor: (d) => d.doctor_name },
        { header: 'Check-In Arrival', accessor: (d) => d.arrival_time },
        { header: 'Wait Est.', accessor: (d) => `${d.wait_time_minutes} min` },
        { header: 'Status', accessor: (d) => <span className={`badge badge-${d.status.toLowerCase()}`}>{d.status}</span> }
      ];
    } else if (reportType === 'workload') {
      return [
        { header: 'Doctor Code', accessor: (d) => d.doctor_id },
        { header: 'Doctor Name', accessor: (d) => d.doctor_name },
        { header: 'Department', accessor: (d) => d.department },
        { header: 'Total Bookings', accessor: (d) => d.total_appointments },
        { header: 'Completed', accessor: (d) => d.completed },
        { header: 'Cancelled', accessor: (d) => d.cancelled },
        { header: 'No Shows', accessor: (d) => d.no_show },
        { header: 'Avg Wait (Min)', accessor: (d) => `${d.avg_waiting_time_minutes}m` }
      ];
    } else {
      // cancellation
      return [
        { header: 'Appt ID', accessor: (d) => <strong style={{ fontFamily: 'monospace' }}>{d.appointment_id}</strong> },
        { header: 'Patient Name', accessor: (d) => d.patient_name },
        { header: 'Doctor', accessor: (d) => d.doctor_name },
        { header: 'Slot Time', accessor: (d) => `${d.date} ${d.time}` },
        { header: 'Reason given for Cancellation', accessor: (d) => d.cancellation_reason }
      ];
    }
  };

  const reportTypes = [
    { label: 'Appointments Summary', value: 'appointment' },
    { label: 'Patient Queue Flow', value: 'queue' },
    { label: 'Doctor Workload Statistics', value: 'workload' },
    { label: 'Cancellations Analysis', value: 'cancellation' }
  ];

  const doctorOptions = doctors.map(d => ({ label: `Dr. ${d.user?.last_name || d.last_name || ''}`, value: d.id }));
  const deptOptions = departments.map(d => ({ label: d.name, value: d.code }));

  if (fetchingFilters) return <LoadingState message="Connecting filter modules..." />;

  return (
    <div className="reports-page">
      <div className="page-header no-print">
        <div className="page-title">
          <h2>Clinical Auditing & Reports</h2>
          <p>Extract, filter, and print operational reports for clinic departments.</p>
        </div>
      </div>

      {/* Filter panel */}
      <div className="search-filter-panel no-print" style={{ background: '#fff', border: '1px solid var(--border-color)', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', width: '100%' }}>
          <div>
            <FilterPanel 
              label="1. Report Category"
              value={reportType} 
              onChange={(val) => setReportType(val as any)} 
              options={reportTypes} 
              allLabel=""
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>2. Start Date</label>
            <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.25rem' }}>3. End Date</label>
            <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div>
            <FilterPanel 
              label="4. Doctor Filter"
              value={doctorFilter} 
              onChange={setDoctorFilter} 
              options={doctorOptions} 
              allLabel="All Doctors" 
            />
          </div>
          <div>
            <FilterPanel 
              label="5. Clinic Department"
              value={deptFilter} 
              onChange={setDeptFilter} 
              options={deptOptions} 
              allLabel="All Departments" 
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={handleGenerateReport} disabled={loading}>
            <FileSpreadsheet size={16} /> Compile Report Data
          </button>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '1rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem' }} className="no-print">
          {error}
        </div>
      )}

      {/* Compiled Report Result Section */}
      {loading ? (
        <LoadingState message="Compiling report matrices..." />
      ) : reportData.length === 0 ? (
        <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }} className="no-print">
          <FileSpreadsheet size={36} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
          <h3>No Report Compiled Yet</h3>
          <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>Select filters above and click "Compile Report Data" to render details.</p>
        </div>
      ) : (
        <div>
          {/* Print specific header */}
          <div className="print-only" style={{ display: 'none', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-dark)', fontWeight: 800 }}>HealthQueue AI Operations Report</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Compiled Category: {reportType.toUpperCase()} | Range: {startDate || 'Beginning'} to {endDate || 'Today'}
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }} className="no-print">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              Report Summary ({reportData.length} records compiled)
            </h3>
            <button className="btn btn-outline btn-sm" onClick={handlePrint} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <Printer size={16} /> Print/Save PDF
            </button>
          </div>

          <DataTable
            data={reportData}
            columns={getColumns()}
          />
        </div>
      )}
      
      {/* Print CSS Rules */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          .app-layout { display: block !important; }
          .sidebar { display: none !important; }
          .navbar { display: none !important; }
          .main-content { padding: 0 !important; border: none !important; }
          .page-wrapper { padding: 0 !important; background: #fff !important; }
          body { background: #fff !important; color: #000 !important; }
          .data-table-container { border: none !important; box-shadow: none !important; }
          .data-table th { background: #f1f5f9 !important; border-bottom: 2px solid #000 !important; }
          .data-table td { border-bottom: 1px solid #e2e8f0 !important; }
        }
      `}</style>
    </div>
  );
};
export default SystemReports;
