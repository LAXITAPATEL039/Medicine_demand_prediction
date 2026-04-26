import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import API from '../../services/api';

const statCard = (label, value, color, icon) => (
  <div key={label} style={{ background: '#fff', borderRadius: '14px', padding: '24px', borderTop: `4px solid ${color}`, boxShadow: '0 2px 8px rgba(0,0,0,0.07)', flex: '1 1 180px' }}>
    <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{icon}</div>
    <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '4px' }}>{label}</div>
    <div style={{ fontSize: '1.7rem', fontWeight: 700, color: '#1e293b' }}>{value}</div>
  </div>
);

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/orders').catch(() => ({ data: [] })),
      API.get('/notifications').catch(() => ({ data: { notifications: [], unreadCount: 0 } })),
      API.get('/sales').catch(() => ({ data: [] })),
    ]).then(([o, n, s]) => {
      setOrders(o.data);
      setNotifications(n.data.notifications || []);
      setSales(s.data);
    }).finally(() => setLoading(false));
  }, []);

  const totalRevenue = sales.reduce((sum, s) => sum + (s.totalRevenue || 0), 0);
  const pending = orders.filter((o) => o.status === 'pending').length;
  const unread = notifications.filter((n) => !n.read).length;

  const statusColor = { pending: '#f59e0b', approved: '#10b981', shipped: '#38bdf8', delivered: '#6366f1', cancelled: '#ef4444' };

  return (
    <Layout title="Dashboard">
      {loading ? <p style={{ color: '#64748b' }}>Loading…</p> : (
        <>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '28px' }}>
            {statCard('Total Orders', orders.length, '#6366f1', '📦')}
            {statCard('Pending Orders', pending, '#f59e0b', '⏳')}
            {statCard('Unread Alerts', unread, '#ef4444', '🔔')}
            {statCard('Total Revenue', `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, '#10b981', '💰')}
          </div>

          <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)', marginBottom: '24px' }}>
            <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>Recent Orders</h3>
            {orders.length === 0 ? <p style={{ color: '#94a3b8' }}>No orders yet.</p> : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', color: '#64748b' }}>
                    {['Order ID', 'Items', 'Total', 'Status', 'Date'].map((h) => <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600 }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 600, color: '#1e293b' }}>#{o._id.slice(-6).toUpperCase()}</td>
                      <td style={{ padding: '12px 14px', color: '#475569' }}>{o.items?.length} item(s)</td>
                      <td style={{ padding: '12px 14px', color: '#10b981', fontWeight: 600 }}>₹{o.totalAmount?.toFixed(2)}</td>
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ background: (statusColor[o.status] || '#94a3b8') + '22', color: statusColor[o.status] || '#94a3b8', padding: '3px 10px', borderRadius: '20px', fontWeight: 600, fontSize: '0.78rem' }}>{o.status}</span>
                      </td>
                      <td style={{ padding: '12px 14px', color: '#94a3b8' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
            <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>Recent Notifications</h3>
            {notifications.length === 0 ? <p style={{ color: '#94a3b8' }}>No notifications.</p> : notifications.slice(0, 4).map((n) => (
              <div key={n._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: '1px solid #f1f5f9', fontSize: '0.88rem' }}>
                <span style={{ color: n.read ? '#94a3b8' : '#1e293b', fontWeight: n.read ? 400 : 600 }}>• {n.title}: {n.message}</span>
                <span style={{ color: '#cbd5e1', fontSize: '0.78rem', whiteSpace: 'nowrap', marginLeft: '12px' }}>{new Date(n.createdAt).toLocaleDateString('en-IN')}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Layout>
  );
}