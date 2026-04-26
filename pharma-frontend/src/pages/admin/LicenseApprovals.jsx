import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import API from '../../services/api';

export default function LicenseApprovals() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = () => {
    setLoading(true);
    API.get('/admin/users/pending')
      .then(r => setUsers(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPending(); }, []);

  const updateStatus = async (id, status) => {
    if (!window.confirm(`Are you sure you want to ${status} this user?`)) return;
    try {
      await API.patch(`/admin/users/${id}/status`, { status });
      setUsers(users.filter(u => u._id !== id));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <AdminLayout title="License Approvals">
      <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>Pending User Registrations</h3>
        {loading ? <p style={{ color: '#64748b' }}>Loading...</p> : 
         users.length === 0 ? <p style={{ color: '#64748b' }}>No pending approvals.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Role</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Company/Pharmacy</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>License File</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', color: '#1e293b', fontWeight: 600 }}>
                    {u.name} <br/><span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 400 }}>{u.email}</span>
                  </td>
                  <td style={{ padding: '14px 16px', textTransform: 'capitalize' }}>{u.role}</td>
                  <td style={{ padding: '14px 16px' }}>{u.pharmacyName || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>
                    {u.licenseFile ? (
                      <a href={`http://localhost:5000/${u.licenseFile.replace('\\', '/')}`} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', fontWeight: 600, textDecoration: 'underline' }}>View License</a>
                    ) : 'No file'}
                  </td>
                  <td style={{ padding: '14px 16px', display: 'flex', gap: '8px' }}>
                    <button onClick={() => updateStatus(u._id, 'approved')} style={{ padding: '6px 14px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Approve</button>
                    <button onClick={() => updateStatus(u._id, 'rejected')} style={{ padding: '6px 14px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
