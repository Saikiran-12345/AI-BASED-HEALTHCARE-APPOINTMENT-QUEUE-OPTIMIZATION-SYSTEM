import React, { useState, useEffect } from 'react';
import { feedbackApi } from '../../services/feedbackApi';
import { doctorApi } from '../../services/doctorApi';
import { MessageSquare, Star } from 'lucide-react';
import DataTable from '../../components/DataTable';
import LoadingState from '../../components/LoadingState';

export const Feedback: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedDoc, setSelectedDoc] = useState('');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchFeedbacksAndDoctors = async () => {
    setLoading(true);
    try {
      const fb = await feedbackApi.list();
      setFeedbacks(fb);
      const docs = await doctorApi.listProfiles();
      setDoctors(docs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacksAndDoctors();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc || !comments.trim()) return;
    
    setSubmitting(true);
    try {
      await feedbackApi.create({
        doctor: Number(selectedDoc),
        rating: Number(rating),
        comments: comments,
        anonymous: anonymous
      });
      setComments('');
      setSelectedDoc('');
      fetchFeedbacksAndDoctors();
    } catch (e) {
      alert("Failed to submit feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { header: 'Doctor Reviewed', accessor: (f: any) => f.doctor_name },
    { header: 'Rating Score', accessor: (f: any) => <span>{f.rating} ★</span> },
    { header: 'Feedback Comments', accessor: (f: any) => f.comments },
    { header: 'Patient Name', accessor: (f: any) => f.patient_name }
  ];

  if (loading && feedbacks.length === 0) return <LoadingState message="Loading clinic feedback..." />;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Doctor Reviews & Feedback</h2>
          <p>Rate your medical consultant and write comments on queue delays or clinic treatments.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        
        {/* Feedback Form */}
        <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid var(--border-color)', padding: '1.5rem', borderRadius: '8px', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Submit Doctor Review</h3>
          
          <div className="form-group">
            <label>Select Doctor Profile</label>
            <select className="form-control" value={selectedDoc} onChange={(e) => setSelectedDoc(e.target.value)} required>
              <option value="">-- Choose Doctor --</option>
              {doctors.map(d => (
                <option key={d.id} value={d.id}>Dr. {d.user?.last_name || d.last_name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Rating (1 to 5 Stars)</label>
            <select className="form-control" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              <option value="5">5 Stars (Excellent)</option>
              <option value="4">4 Stars (Good)</option>
              <option value="3">3 Stars (Average)</option>
              <option value="2">2 Stars (Poor)</option>
              <option value="1">1 Star (Dissatisfied)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Review Comments</label>
            <textarea className="form-control" rows={3} value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Provide specific clinical review details..." required />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <input type="checkbox" id="anon" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
            <label htmlFor="anon" style={{ fontSize: '0.85rem', fontWeight: 600, userSelect: 'none' }}>Submit review anonymously</label>
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
            Submit Feedback
          </button>
        </form>

        {/* Feedback List */}
        <DataTable
          title="Your Submitted Reviews"
          data={feedbacks}
          columns={columns}
          emptyMessage="You have not submitted any reviews yet."
        />
      </div>
    </div>
  );
};
export default Feedback;
