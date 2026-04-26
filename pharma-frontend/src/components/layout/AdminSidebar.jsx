import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const adminNavItems = [
  { label: 'Dashboard',         path: '/admin',             icon: '👑' },
  { label: 'License Approvals', path: '/admin/licenses',    icon: '📋' },
  { label: 'Medicine Approvals',path: '/admin/medicines',   icon: '🔬' },
  { label: 'Delivery Tracking', path: '/admin/deliveries',  icon: '🚚' },
  { label: 'Global Sales',      path: '/admin/sales',       icon: '🌍' },
  { label: 'Premium Users',     path: '/admin/premium',     icon: '💎' },
];

export default function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{ width:'230px', minHeight:'100vh', background:'linear-gradient(180deg,#1e1b4b,#312e81)', color:'#f1f5f9', display:'flex', flexDirection:'column', flexShrink:0 }}>
      <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid #ffffff12' }}>
        <div style={{ fontSize:'1.5rem', marginBottom:'6px' }}>👑</div>
        <div style={{ fontWeight:700, fontSize:'1rem', color:'#818cf8' }}>PharmaAdmin</div>
        <div style={{ fontSize:'0.78rem', color:'#c7d2fe', marginTop:'2px' }}>Admin Control Center</div>
      </div>

      {user && (
        <div style={{ padding:'14px 20px', borderBottom:'1px solid #ffffff12' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{ width:'34px', height:'34px', borderRadius:'50%', background:'linear-gradient(135deg,#818cf8,#4f46e5)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'0.9rem', flexShrink:0 }}>A</div>
            <div>
              <div style={{ fontWeight:600, fontSize:'0.85rem', color:'#f1f5f9' }}>{user.name}</div>
              <div style={{ fontSize:'0.72rem', color:'#a5b4fc' }}>Super Admin</div>
            </div>
          </div>
        </div>
      )}

      <nav style={{ flex:1, padding:'12px 0' }}>
        {adminNavItems.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === '/admin'} style={({ isActive }) => ({
            display:'flex', alignItems:'center', gap:'10px',
            padding:'11px 20px', textDecoration:'none',
            color: isActive ? '#818cf8' : '#a5b4fc',
            background: isActive ? '#ffffff0d' : 'transparent',
            borderLeft: isActive ? '3px solid #818cf8' : '3px solid transparent',
            fontWeight: isActive ? 600 : 400, fontSize:'0.88rem',
            transition:'all 0.15s',
          })}>
            <span>{item.icon}</span>
            <span style={{ flex:1 }}>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{ padding:'16px 20px', borderTop:'1px solid #ffffff12' }}>
        <button onClick={handleLogout} style={{ width:'100%', padding:'9px', background:'transparent', border:'1px solid #4338ca', color:'#a5b4fc', borderRadius:'8px', cursor:'pointer', fontWeight:600, fontSize:'0.85rem', transition:'all 0.15s' }}
          onMouseOver={(e)=>{e.target.style.background='#ef444422';e.target.style.color='#ef4444';e.target.style.borderColor='#ef4444';}}
          onMouseOut={(e)=>{e.target.style.background='transparent';e.target.style.color='#a5b4fc';e.target.style.borderColor='#4338ca';}}>
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}
