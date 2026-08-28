import React, { useState, useEffect } from 'react';
import { User, ShieldCheck } from 'lucide-react';
import { authApi } from '../../services/authApi';
import type { User as UserType } from '../../types';
import LoadingState from '../../components/LoadingState';

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserType | null>(null);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await authApi.getProfile();
      setProfile(data);
      
      const patProfile = data.patient_profile || { address: '', emergency_contact_name: '', emergency_contact_phone: '' };
      setFormData({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        phone: data.phone || '',
        address: patProfile.address || '',
        emergency_contact_name: patProfile.emergency_contact_name || '',
        emergency_contact_phone: patProfile.emergency_contact_phone || ''
      });
    } catch (e) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const updated = await authApi.updateProfile({
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        phone: formData.phone,
        patient_profile: {
          address: formData.address,
          emergency_contact_name: formData.emergency_contact_name,
          emergency_contact_phone: formData.emergency_contact_phone
        }
      });
      setProfile(updated);
      setMessage('Profile updated successfully!');
      
      // Update local storage user data
      const localUser = localStorage.getItem('user');
      if (localUser) {
        const parsed = JSON.parse(localUser);
        localStorage.setItem('user', JSON.stringify({ ...parsed, ...updated }));
      }
    } catch (err: any) {
      setError('Failed to save profile updates.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading your profile details..." />;

  return (
    <div className="profile-page" style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-title">
          <h2>My Profile</h2>
          <p>Manage your account settings, phone number, and emergency contacts.</p>
        </div>
      </div>

      {message && (
        <div style={{ backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', color: '#15803d', padding: '0.85rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem', fontWeight: 600 }}>
          {message}
        </div>
      )}

      {error && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '0.85rem', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '10px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
        
        {/* Profile Card Header */}
        <div style={{ padding: '2rem', background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)', color: '#fff', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={32} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {profile?.full_name}
            </h3>
            <span style={{ fontSize: '0.85rem', opacity: 0.9, display: 'inline-flex', alignItems: 'center', gap: '0.25rem', backgroundColor: 'rgba(255,255,255,0.15)', padding: '0.25rem 0.625rem', borderRadius: '9999px', marginTop: '0.25rem', fontWeight: 600 }}>
              <ShieldCheck size={14} /> Patient ID: {profile?.patient_profile?.patient_id}
            </span>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.25rem', color: 'var(--primary-dark)' }}>Personal Details</h3>
          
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
                disabled={saving}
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
                disabled={saving}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="text"
                id="phone"
                name="phone"
                className="form-control"
                value={formData.phone}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address">Residential Address</label>
            <textarea
              id="address"
              name="address"
              className="form-control"
              rows={2}
              value={formData.address}
              onChange={handleChange}
              disabled={saving}
              style={{ fontFamily: 'inherit', resize: 'vertical' }}
            />
          </div>

          <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.25rem', marginTop: '2rem', color: 'var(--primary-dark)' }}>Emergency Contact</h3>

          <div className="form-row" style={{ marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label htmlFor="emergency_contact_name">Contact Person Name</label>
              <input
                type="text"
                id="emergency_contact_name"
                name="emergency_contact_name"
                className="form-control"
                value={formData.emergency_contact_name}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="emergency_contact_phone">Contact Phone Number</label>
              <input
                type="text"
                id="emergency_contact_phone"
                name="emergency_contact_phone"
                className="form-control"
                value={formData.emergency_contact_phone}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving changes...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};
export default Profile;
