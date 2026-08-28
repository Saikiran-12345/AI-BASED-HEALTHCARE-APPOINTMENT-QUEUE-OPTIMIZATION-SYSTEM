import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { User, Award, Stethoscope, CalendarRange } from 'lucide-react';
import { doctorApi } from '../../services/doctorApi';
import { departmentApi } from '../../services/departmentApi';
import { DoctorProfile, Department } from '../../types';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import FilterPanel from '../../components/FilterPanel';

export const Doctors: React.FC = () => {
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const selectedDept = searchParams.get('department') || '';

  const fetchDoctorsAndDepts = async () => {
    setLoading(true);
    setError(false);
    try {
      const deptData = await departmentApi.list();
      setDepartments(deptData);

      const params: any = {};
      if (selectedDept) {
        params.department = selectedDept;
      }
      const docData = await doctorApi.listProfiles(params);
      setDoctors(docData);
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorsAndDepts();
  }, [selectedDept]);

  const handleDeptFilterChange = (val: string) => {
    if (val) {
      setSearchParams({ department: val });
    } else {
      setSearchParams({});
    }
  };

  if (loading) return <LoadingState message="Fetching clinic doctor schedules..." />;
  if (error) return <ErrorState message="Could not retrieve doctor profiles." onRetry={fetchDoctorsAndDepts} />;

  const deptOptions = departments.map(d => ({ label: d.name, value: d.code }));

  return (
    <div className="doctors-list">
      <div className="page-header">
        <div className="page-title">
          <h2>Our Doctors</h2>
          <p>Consult with our qualified specialists across departments.</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ width: '240px' }}>
          <FilterPanel
            label="Filter by Clinic Department"
            value={selectedDept}
            onChange={handleDeptFilterChange}
            options={deptOptions}
            allLabel="All Departments"
          />
        </div>
      </div>

      {doctors.length === 0 ? (
        <div style={{ backgroundColor: '#fff', border: '1px solid var(--border-color)', padding: '3rem', borderRadius: '8px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <User size={36} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
          <h3>No Doctors Available</h3>
          <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>There are no active doctors listed for this department.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {Array.isArray(doctors) && doctors.map((doc) => (
            <div 
              key={doc.id} 
              style={{ 
                background: '#fff', 
                border: '1px solid var(--border-color)', 
                borderRadius: '8px', 
                padding: '1.5rem', 
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Dr. {doc.first_name} {doc.last_name}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Stethoscope size={12} /> {doc.specialization}
                  </span>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Department:</span>
                  <strong style={{ color: 'var(--text-main)' }}>{doc.department_name}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Experience:</span>
                  <strong style={{ color: 'var(--text-main)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Award size={14} style={{ color: 'var(--primary-color)' }} /> {doc.experience_years} Years
                  </strong>
                </div>
              </div>

              <button 
                className="btn btn-primary btn-sm btn-block" 
                onClick={() => navigate(`/book-appointment?doctor=${doc.id}&department=${doc.department}`)}
                style={{ marginTop: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
              >
                <CalendarRange size={14} /> Schedule Appointment
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default Doctors;
