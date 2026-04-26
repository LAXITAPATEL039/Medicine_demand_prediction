import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import API from '../../services/api';

const navItems = [
  { label: 'Dashboard',         path: '/dashboard',    icon: '🏠' },
  { label: 'License Request',   path: '/license',      icon: '📋' },
  { label: 'Orders',            path: '/orders',       icon: '📦' },
  { label: 'Daily Sales',       path: '/sales',        icon: '📊' },
  { label: 'Demand Prediction', path: '/demand',       icon: '🧠' },
  { label: 'Payments',          path: '/payments',     icon: '💳' },
  { label: 'Notifications',     path: '/notifications',icon: '🔔' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    API.get('/notifications').then((r) => setUnread(r.data.unreadCount || 0)).catch(() => {});
    const interval = setInterval(() => {
      API.get('/notifications').then((r) => setUnread(r.data.unreadCount || 0)).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{ width:'230px', minHeight:'100vh', background:'linear-gradient(180deg,#0f172a,#1e293b)', color:'#f1f5f9', display:'flex', flexDirection:'column', flexShrink:0 }}>
      <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid #ffffff12' }}>
        <div style={{ fontSize:'1.5rem', marginBottom:'6px' }}>💊</div>
        <div style={{ fontWeight:700, fontSize:'1rem', color:'#38bdf8' }}>PharmaApp</div>
        <div style={{ fontSize:'0.78rem', color:'#64748b', marginTop:'2px' }}>Pharmacist Portal</div>
      </div>

      {user && (
        <div style={{ padding:'14px 20px', borderBottom:'1px solid #ffffff12' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{ width:'34px', height:'34px', borderRadius:'50%', background:'linear-gradient(135deg,#38bdf8,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.9rem', flexShrink:0 }}>{user.name?.[0]?.toUpperCase()}</div>
            <div>
              <div style={{ fontWeight:600, fontSize:'0.85rem', color:'#f1f5f9', display:'flex', alignItems:'center', gap:'6px' }}>
                {user.name}
                {user.premiumStatus === 'premium' && <span style={{ background:'linear-gradient(135deg,#f59e0b,#fbbf24)', color:'#fff', fontSize:'0.6rem', padding:'2px 6px', borderRadius:'10px', fontWeight:800 }}>PRO</span>}
              </div>
              <div style={{ fontSize:'0.72rem', color:'#64748b' }}>{user.pharmacyName || user.email}</div>
            </div>
          </div>
        </div>
      )}

      <nav style={{ flex:1, padding:'12px 0' }}>
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} style={({ isActive }) => ({
            display:'flex', alignItems:'center', gap:'10px',
            padding:'11px 20px', textDecoration:'none',
            color: isActive ? '#38bdf8' : '#94a3b8',
            background: isActive ? '#ffffff0d' : 'transparent',
            borderLeft: isActive ? '3px solid #38bdf8' : '3px solid transparent',
            fontWeight: isActive ? 600 : 400, fontSize:'0.88rem',
            transition:'all 0.15s',
          })}>
            <span>{item.icon}</span>
            <span style={{ flex:1 }}>{item.label}</span>
            {item.path === '/notifications' && unread > 0 && (
              <span style={{ background:'#ef4444', color:'#fff', borderRadius:'10px', padding:'1px 6px', fontSize:'0.7rem', fontWeight:700 }}>{unread}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div style={{ padding:'16px 20px', borderTop:'1px solid #ffffff12' }}>
        <button onClick={handleLogout} style={{ width:'100%', padding:'9px', background:'transparent', border:'1px solid #334155', color:'#94a3b8', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.85rem', transition:'all 0.15s' }}
          onMouseOver={(e)=>{e.target.style.background='#ef444422';e.target.style.color='#ef4444';e.target.style.borderColor='#ef4444';}}
          onMouseOut={(e)=>{e.target.style.background='transparent';e.target.style.color='#94a3b8';e.target.style.borderColor='#334155';}}>
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}
