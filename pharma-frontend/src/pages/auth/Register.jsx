import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth(); // just to have it
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'pharmacist', pharmacyName: '', phone: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validateFile = (f) => {
    if (!f) return 'Please select a license file';
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) return 'Only PDF, JPG, PNG allowed';
    if (f.size > 5 * 1024 * 1024) return 'File size must be under 5MB';
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    
    if (!form.name || !form.email || !form.password) return setError('Name, email and password are required');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    
    if (form.role !== 'admin') {
      const fileErr = validateFile(file);
      if (fileErr) return setError(fileErr);
      if (!form.pharmacyName && form.role === 'pharmacist') return setError('Pharmacy name is required');
    }

    setLoading(true);
    const fd = new FormData();
    Object.keys(form).forEach(k => fd.append(k, form[k]));
    if (file) fd.append('licenseFile', file);

    try {
      const { data } = await API.post('/auth/register', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      
      if (data.user.isApproved) {
        // Admin auto-approved
        localStorage.setItem('pharma_token', data.token);
        navigate('/admin');
        window.location.reload(); // force reload to fetch user in context
      } else {
        setSuccess('✅ Registration successful! Your license is pending admin approval.');
        setForm({ name: '', email: '', password: '', confirmPassword: '', role: 'pharmacist', pharmacyName: '', phone: '' });
        setFile(null);
        if (fileRef.current) fileRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const fields = [
    { label: 'Full Name', name: 'name', type: 'text' },
    { label: 'Email', name: 'email', type: 'email' },
    { label: 'Phone', name: 'phone', type: 'tel' },
    { label: form.role === 'pharmacist' ? 'Pharmacy Name' : 'Company Name', name: 'pharmacyName', type: 'text', showFor: ['pharmacist', 'manufacturer'] },
    { label: 'Password', name: 'password', type: 'password' },
    { label: 'Confirm Password', name: 'confirmPassword', type: 'password' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e293b)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '460px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ fontSize: '2rem' }}>💊</div>
          <h1 style={{ margin: '8px 0 4px', fontSize: '1.4rem', color: '#1e293b' }}>Create Account</h1>
          <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Join PharmaApp today</p>
        </div>

        {error && <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px' }}>{error}</div>}
        {success && <div style={{ background: '#f0fdf4', border: '1px solid #86efac', color: '#16a34a', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px' }}>{success}</div>}

        {!success && (
          <form onSubmit={submit}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Role</label>
              <select name="role" value={form.role} onChange={handle}
                style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none' }}>
                <option value="pharmacist">Pharmacist</option>
                <option value="manufacturer">Manufacturer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {fields.map((f) => {
              if (f.showFor && !f.showFor.includes(form.role)) return null;
              return (
                <div key={f.name} style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>{f.label}</label>
                  <input name={f.name} type={f.type} value={form[f.name]} onChange={handle}
                    style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
              );
            })}

            {form.role !== 'admin' && (
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>License Document * <span style={{fontWeight:400, color:'#94a3b8'}}>(PDF/JPG, max 5MB)</span></label>
                <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0])}
                  style={{ width: '100%', padding: '8px', border: '1.5px dashed #cbd5e1', borderRadius: '8px', background: '#f8fafc' }} />
                {file && <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '6px' }}>📄 {file.name}</div>}
              </div>
            )}

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '12px', background: loading ? '#94a3b8' : 'linear-gradient(135deg,#38bdf8,#6366f1)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer' }}>
              {loading ? 'Registering…' : 'Create Account'}
            </button>
          </form>
        )}
        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.88rem', color: '#64748b' }}>
          Already have an account? <Link to="/login" style={{ color: '#6366f1', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
