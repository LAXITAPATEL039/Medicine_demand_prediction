import { useState, useEffect, useRef } from 'react';
import Layout from '../../components/layout/Layout';
import API from '../../services/api';

export default function LicenseRequest() {
  const [licenses, setLicenses] = useState([]);
  const [file, setFile] = useState(null);
  const [pharmacyName, setPharmacyName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const fetchLicenses = () =>
    API.get('/license/my').then((r) => setLicenses(r.data)).catch(() => {});

  useEffect(() => { fetchLicenses(); }, []);

  const validateFile = (f) => {
    if (!f) return 'Please select a file';
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) return 'Only PDF, JPG, PNG allowed';
    if (f.size > 5 * 1024 * 1024) return 'File size must be under 5MB';
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    const fileErr = validateFile(file);
    if (fileErr) return setError(fileErr);
    if (!pharmacyName.trim()) return setError('Pharmacy name is required');

    setLoading(true);
    const fd = new FormData();
    fd.append('licenseFile', file);
    fd.append('pharmacyName', pharmacyName);
    try {
      await API.post('/license/submit', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('✅ License submitted! Admin has been notified.');
      setFile(null); setPharmacyName('');
      if (fileRef.current) fileRef.current.value = '';
      fetchLicenses();
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  const statusColor = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444' };
  const statusStep = { pending: 1, approved: 2, rejected: 2 };

  return (
    <Layout title="License Request">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap' }}>

        {/* Submit Form */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
          <h3 style={{ margin: '0 0 6px', color: '#1e293b' }}>Submit License</h3>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '20px' }}>Upload your pharmacy license for admin review. A copy will be sent to the admin automatically.</p>

          <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '12px 14px', marginBottom: '20px', fontSize: '0.82rem', color: '#0369a1' }}>
            🤖 <strong>AI License Scanning</strong> — coming soon. The system will automatically verify your license details.
          </div>

          {error && <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', padding: '10px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.85rem' }}>{error}</div>}
          {success && <div style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#16a34a', padding: '10px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.85rem' }}>{success}</div>}

          <form onSubmit={submit}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Pharmacy Name *</label>
            <input value={pharmacyName} onChange={(e) => setPharmacyName(e.target.value)}
              style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', marginBottom: '16px', boxSizing: 'border-box', fontSize: '0.9rem' }}
              placeholder="e.g. MediCare Pharmacy" />

            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>License File * <span style={{ color: '#94a3b8', fontWeight: 400 }}>(PDF/JPG/PNG, max 5MB)</span></label>
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])}
              style={{ width: '100%', padding: '8px', border: '1.5px dashed #cbd5e1', borderRadius: '8px', marginBottom: '20px', boxSizing: 'border-box', background: '#f8fafc' }} />

            {file && <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '14px' }}>📄 {file.name} ({(file.size / 1024).toFixed(1)} KB)</div>}

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '12px', background: loading ? '#94a3b8' : 'linear-gradient(135deg,#38bdf8,#6366f1)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Submitting…' : 'Submit License Request'}
            </button>
          </form>
        </div>

        {/* License History */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#1e293b' }}>My Submissions</h3>
          {licenses.length === 0 ? <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No license submissions yet.</p> : licenses.map((lic) => (
            <div key={lic._id} style={{ border: '1px solid #f1f5f9', borderRadius: '10px', padding: '16px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.9rem' }}>{lic.pharmacyName}</span>
                <span style={{ background: (statusColor[lic.status] || '#94a3b8') + '22', color: statusColor[lic.status] || '#94a3b8', padding: '3px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700 }}>{lic.status}</span>
              </div>
              {/* Progress Bar */}
              <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                {['Submitted', lic.status === 'rejected' ? 'Rejected' : 'Approved'].map((step, i) => (
                  <div key={step} style={{ flex: 1, height: '4px', borderRadius: '2px', background: (statusStep[lic.status] || 0) > i ? statusColor[lic.status] : '#e2e8f0' }} />
                ))}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Submitted: {new Date(lic.submittedAt).toLocaleDateString('en-IN')}</div>
              {lic.remarks && <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '6px' }}>Remarks: {lic.remarks}</div>}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
