import React, { useState } from 'react';
import { UserCheck, Stethoscope } from 'lucide-react';
import { authApi } from '../../services/authApi';

export const PatientRegistration: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: 'Password123!', // default password for receptionist registrations
    first_name: '',
    last_name: '',
    phone: '',
    gender: 'MALE',
    date_of_birth: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username) {
      setError('Username is required.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authApi.register({
        ...formData,
        password_confirm: formData.password,
        role: 'PATIENT'
      });
      setSuccess(`Patient account created successfully! Patient ID: ${response.user.patient_profile?.patient_id}`);
      
      // Reset form
      setFormData({
        username: '',
        email: '',
        password: 'Password123!',
        first_name: '',
        last_name: '',
        phone: '',
        gender: 'MALE',
        date_of_birth: '',
        address: '',
        emergency_contact_name: '',
        emergency_contact_phone: ''
      });
    } catch (err: any) {
      setError(err?.data?.username?.[0] || err?.data?.error || 'Registration failed. Username might be taken.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="patient-registration" style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title">
          <h2>Walk-In Patient Registration</h2>
          <p>Register new walk-in patients in the system database to schedule them for today's queue.</p>
        </div>
      </div>

      {success && (
        <div style={{ backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', color: '#15803d', padding: '1rem', borderRadius: '6px', fontSize: '0.95rem', marginBottom: '1.5rem', fontWeight: 600 }}>
          {success}
        </div>
      )}

      {error && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '1rem', borderRadius: '6px', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        
        <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.25rem', color: 'var(--primary-dark)' }}>Account Info</h3>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="username">Username (Unique) *</label>
            <input
              type="text"
              id="username"
              name="username"
              className="form-control"
              value={formData.username}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password">Temporary Password</label>
          <input
            type="text"
            id="password"
            name="password"
            className="form-control"
            value={formData.password}
            onChange={handleChange}
            disabled={loading}
            required
          />
        </div>

        <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.25rem', marginTop: '2rem', color: 'var(--primary-dark)' }}>Patient Demographics</h3>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name">First Name</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              className="form-control"
              value={formData.first_name}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="last_name">Last Name</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              className="form-control"
              value={formData.last_name}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="text"
              id="phone"
              name="phone"
              className="form-control"
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              className="form-control"
              value={formData.gender}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="date_of_birth">Date of Birth</label>
          <input
            type="date"
            id="date_of_birth"
            name="date_of_birth"
            className="form-control"
            value={formData.date_of_birth}
            onChange={handleChange}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            className="form-control"
            rows={2}
            value={formData.address}
            onChange={handleChange}
            disabled={loading}
            style={{ fontFamily: 'inherit', resize: 'vertical' }}
          />
        </div>

        <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.25rem', marginTop: '2rem', color: 'var(--primary-dark)' }}>Emergency Contact</h3>

        <div className="form-row" style={{ marginBottom: '2rem' }}>
          <div className="form-group">
            <label htmlFor="emergency_contact_name">Emergency Contact Name</label>
            <input
              type="text"
              id="emergency_contact_name"
              name="emergency_contact_name"
              className="form-control"
              value={formData.emergency_contact_name}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="emergency_contact_phone">Emergency Contact Phone</label>
            <input
              type="text"
              id="emergency_contact_phone"
              name="emergency_contact_phone"
              className="form-control"
              value={formData.emergency_contact_phone}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Registering Patient...' : 'Register Walk-In Patient'}
        </button>
      </form>
    </div>
  );
};
export default PatientRegistration;
