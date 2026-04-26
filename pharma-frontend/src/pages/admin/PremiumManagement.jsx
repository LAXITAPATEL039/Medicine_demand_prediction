import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import API from '../../services/api';

export default function PremiumManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/premium-users')
      .then(r => setUsers(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalPremiumRevenue = users.reduce((sum, u) => sum + (u.premiumAmount || 0), 0);
  const premiumCount = users.filter(u => u.premiumStatus === 'premium').length;

  return (
    <AdminLayout title="Premium Subscriptions">
      <div style={{ display: 'flex', gap: '24px', marginBottom: '24px' }}>
        <div style={{ background: 'linear-gradient(135deg, #818cf8, #4f46e5)', borderRadius: '14px', padding: '24px', flex: 1, color: '#fff', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)' }}>
          <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '4px' }}>Total Premium Revenue</div>
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>₹{totalPremiumRevenue.toLocaleString('en-IN')}</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', flex: 1, boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
          <div style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '4px' }}>Active Premium Users</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: '#1e293b' }}>{premiumCount} <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 400 }}>/ {users.length} total</span></div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>User Subscriptions</h3>
        {loading ? <p style={{ color: '#64748b' }}>Loading...</p> : 
         users.length === 0 ? <p style={{ color: '#64748b' }}>No users found.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>User / Company</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Role</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Plan</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Amount Paid</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', color: '#1e293b', fontWeight: 600 }}>
                    {u.name} <br/><span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 400 }}>{u.pharmacyName || '—'}</span>
                  </td>
                  <td style={{ padding: '14px 16px', textTransform: 'capitalize' }}>{u.role}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ background: u.premiumStatus === 'premium' ? '#e0e7ff' : '#f1f5f9', color: u.premiumStatus === 'premium' ? '#4f46e5' : '#64748b', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                      {u.premiumStatus}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: u.premiumStatus === 'premium' ? '#10b981' : '#94a3b8' }}>
                    ₹{u.premiumAmount || 0}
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
