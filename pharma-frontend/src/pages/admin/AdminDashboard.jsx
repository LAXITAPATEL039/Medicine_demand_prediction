import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import API from '../../services/api';

const statCard = (label, value, color, icon) => (
  <div key={label} style={{ background: '#fff', borderRadius: '14px', padding: '24px', borderTop: `4px solid ${color}`, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', flex: '1 1 180px' }}>
    <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{icon}</div>
    <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '4px' }}>{label}</div>
    <div style={{ fontSize: '1.7rem', fontWeight: 700, color: '#1e293b' }}>{value}</div>
  </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState({ pendingUsers: 0, pendingMedicines: 0, totalSales: 0, premiumRevenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/admin/users/pending').catch(() => ({ data: [] })),
      API.get('/admin/medicines/pending').catch(() => ({ data: [] })),
      API.get('/admin/sales').catch(() => ({ data: [] })),
      API.get('/admin/premium-users').catch(() => ({ data: [] }))
    ]).then(([u, m, s, p]) => {
      const totalSales = s.data.reduce((sum, sale) => sum + (sale.totalRevenue || 0), 0);
      const premiumRev = p.data.reduce((sum, user) => sum + (user.premiumAmount || 0), 0);
      setStats({
        pendingUsers: u.data.length,
        pendingMedicines: m.data.length,
        totalSales,
        premiumRevenue: premiumRev
      });
    }).finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout title="Admin Dashboard">
      {loading ? <p style={{ color: '#64748b' }}>Loading overview...</p> : (
        <>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '28px' }}>
            {statCard('Pending Licenses', stats.pendingUsers, '#f59e0b', '📋')}
            {statCard('Pending Medicines', stats.pendingMedicines, '#ef4444', '🔬')}
            {statCard('Global Sales', `₹${stats.totalSales.toLocaleString('en-IN')}`, '#10b981', '🌍')}
            {statCard('Premium Revenue', `₹${stats.premiumRevenue.toLocaleString('en-IN')}`, '#6366f1', '💎')}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
              <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <a href="/admin/licenses" style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: '#334155' }}>Review Licenses</span>
                  <span style={{ background: '#f59e0b', color: '#fff', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 700 }}>{stats.pendingUsers} Pending</span>
                </a>
                <a href="/admin/medicines" style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: '#334155' }}>Review Medicines</span>
                  <span style={{ background: '#ef4444', color: '#fff', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 700 }}>{stats.pendingMedicines} Pending</span>
                </a>
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
              <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>System Status</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
                  <div style={{ color: '#475569', fontSize: '0.9rem' }}>API Server Operational</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
                  <div style={{ color: '#475569', fontSize: '0.9rem' }}>Database Connected</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
                  <div style={{ color: '#475569', fontSize: '0.9rem' }}>OCR Verification Engine (Simulation Mode)</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
