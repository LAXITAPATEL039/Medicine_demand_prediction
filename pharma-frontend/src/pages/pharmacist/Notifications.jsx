import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import API from '../../services/api';

const typeStyle = {
  order:   { border:'#6366f1', bg:'#f5f3ff', icon:'📦' },
  license: { border:'#38bdf8', bg:'#f0f9ff', icon:'📋' },
  medicine:{ border:'#10b981', bg:'#f0fdf4', icon:'💊' },
  payment: { border:'#f59e0b', bg:'#fffbeb', icon:'💳' },
  system:  { border:'#64748b', bg:'#f8fafc', icon:'🔔' },
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = () =>
    API.get('/notifications').then((r) => {
      setNotifications(r.data.notifications || []);
      setUnreadCount(r.data.unreadCount || 0);
    }).catch(() => {}).finally(() => setLoading(false));

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const markRead = async (id) => {
    await API.patch(`/notifications/${id}/read`).catch(() => {});
    setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllRead = async () => {
    await API.patch('/notifications/read-all').catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  return (
    <Layout title="Notifications">
      <div style={{ maxWidth:'680px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
          <span style={{ color:'#64748b', fontSize:'0.88rem' }}>{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up ✅'}</span>
          {unreadCount > 0 && (
            <button onClick={markAllRead} style={{ padding:'7px 16px', border:'1px solid #e2e8f0', background:'#fff', color:'#475569', borderRadius:'8px', cursor:'pointer', fontSize:'0.82rem', fontWeight:600 }}>Mark all read</button>
          )}
        </div>

        {loading ? <p style={{ color:'#94a3b8' }}>Loading…</p> :
          notifications.length === 0 ? <p style={{ color:'#94a3b8' }}>No notifications yet.</p> :
          notifications.map((n) => {
            const s = typeStyle[n.type] || typeStyle.system;
            return (
              <div key={n._id} onClick={() => !n.read && markRead(n._id)} style={{
                background: n.read ? '#f8fafc' : s.bg,
                border: `1px solid ${n.read ? '#e2e8f0' : s.border}`,
                borderLeft: `4px solid ${n.read ? '#cbd5e1' : s.border}`,
                borderRadius:'10px', padding:'16px 18px',
                display:'flex', gap:'14px', alignItems:'flex-start',
                marginBottom:'12px', cursor: n.read ? 'default' : 'pointer',
                transition:'all 0.2s', opacity: n.read ? 0.75 : 1,
              }}>
                <span style={{ fontSize:'1.2rem' }}>{s.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight: n.read ? 500 : 700, color:'#1e293b', marginBottom:'3px', fontSize:'0.9rem' }}>{n.title}</div>
                  <div style={{ fontSize:'0.85rem', color:'#475569' }}>{n.message}</div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'6px', whiteSpace:'nowrap' }}>
                  <span style={{ fontSize:'0.75rem', color:'#94a3b8' }}>{new Date(n.createdAt).toLocaleDateString('en-IN')}</span>
                  {!n.read && <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:s.border, display:'block' }}/>}
                </div>
              </div>
            );
          })
        }
      </div>
    </Layout>
  );
}
