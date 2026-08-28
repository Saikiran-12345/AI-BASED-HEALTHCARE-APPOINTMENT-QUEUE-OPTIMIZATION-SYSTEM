import React, { useState, useEffect } from 'react';
import { 
  Users, Calendar, Clock, Activity, BarChart3, 
  TrendingUp, RefreshCw, AlertTriangle, ShieldCheck 
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { analyticsApi } from '../../services/analyticsApi';
import { PatientFlowAnalytics } from '../../types';
import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/ChartCard';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<PatientFlowAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(false);
    try {
      const analyticsData = await analyticsApi.getPatientFlow();
      setData(analyticsData);
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) return <LoadingState message="Loading administrator metrics dashboard..." />;
  if (error) return <ErrorState message="Could not fetch system analytics." onRetry={fetchAnalytics} />;

  // Chart data preps
  const lineData = data?.daily_appointments || [];
  const barData = data?.doctor_load || [];
  const pieData = data?.department_load || [];

  // Colors for Pie Chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1', '#a4de6c'];

  return (
    <div className="admin-dashboard">
      <div className="page-header">
        <div className="page-title">
          <h2>Clinical BI Dashboard</h2>
          <p>Supervise system-wide patient flow, wait times, department load balance, and metrics.</p>
        </div>
        <button className="btn btn-outline" onClick={fetchAnalytics} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <RefreshCw size={16} /> Refresh Analytics
        </button>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-grid">
        <DashboardCard
          title="Total Bookings (30d)"
          value={data?.total_appointments || 0}
          icon={<Calendar size={22} />}
        />
        <DashboardCard
          title="System Avg Wait Time"
          value={`${data?.avg_waiting_time_minutes || 0} min`}
          icon={<Clock size={22} style={{ color: '#d97706' }} />}
        />
        <DashboardCard
          title="Avg Session Duration"
          value={`${data?.avg_consultation_time_minutes || 0} min`}
          icon={<Activity size={22} style={{ color: '#0d9488' }} />}
        />
        <DashboardCard
          title="Session Completion"
          value={`${data?.rates?.completion_rate || 0}%`}
          icon={<TrendingUp size={22} style={{ color: '#16a34a' }} />}
          description={`Cancelled: ${data?.rates?.cancellation_rate || 0}% | No Show: ${data?.rates?.noshow_rate || 0}%`}
        />
      </div>

      {/* Charts Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '2rem' }}>
        
        {/* Patient Flow Chart */}
        <ChartCard title="Daily Bookings Flow (Past 30 Days)" description="Monitors patient registration load over time.">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" name="Patient Appointments" stroke="var(--primary-color)" strokeWidth={2} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Doctorcaseload load */}
        <ChartCard title="Appointments Load by Doctor" description="Compares workloads across registered medical physicians.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="doctor_name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" name="Appointments Booked" fill="var(--secondary-color)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Department load pie */}
        <ChartCard title="Caseload Distribution by Department" description="Breaks down patient loading across specialized clinics.">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
                nameKey="department__name"
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Peak Hours Peak Load Chart */}
        <ChartCard title="Peak Hours Demand (Top Time Slots)" description="Highlights the most popular slots chosen for appointments.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.peak_hours || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" name="Bookings count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="disclaimer-bar">
        This application is an educational software demonstration. All database logs represent synthetic patient records.
      </div>
    </div>
  );
};
export default AdminDashboard;
