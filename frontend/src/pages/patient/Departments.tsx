import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Stethoscope, ArrowRight } from 'lucide-react';
import { departmentApi } from '../../services/departmentApi';
import { Department } from '../../types';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';

export const Departments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const fetchDepartments = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await departmentApi.list();
      setDepartments(data);
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  if (loading) return <LoadingState message="Loading clinic departments..." />;
  if (error) return <ErrorState message="Could not fetch departments." onRetry={fetchDepartments} />;

  return (
    <div className="departments-list">
      <div className="page-header">
        <div className="page-title">
          <h2>Medical Departments</h2>
          <p>Browse our specialized clinics and book a consultation with our experienced physicians.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {Array.isArray(departments) && departments.map((dept) => (
          <div 
            key={dept.code} 
            style={{ 
              background: '#fff', 
              border: '1px solid var(--border-color)', 
              borderRadius: '8px', 
              padding: '1.5rem', 
              boxShadow: 'var(--shadow-sm)', 
              display: 'flex', 
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%' 
            }}
          >
            <div>
              <div 
                style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '6px', 
                  backgroundColor: 'var(--primary-light)', 
                  color: 'var(--primary-color)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  marginBottom: '1rem' 
                }}
              >
                <Building2 size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                {dept.name}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '1.5rem' }}>
                {dept.description || 'No description available for this clinic department.'}
              </p>
            </div>
            
            <button 
              className="btn btn-outline btn-block btn-sm" 
              onClick={() => navigate(`/doctors?department=${dept.code}`)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
            >
              View Doctors <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
export default Departments;
