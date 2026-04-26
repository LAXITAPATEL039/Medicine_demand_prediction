import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import API from '../../services/api';

const methodLabel = { cod:'Cash on Delivery', razorpay:'Razorpay', bank_transfer:'Bank Transfer' };
const payColor = { unpaid:'#f59e0b', paid:'#10b981', refunded:'#6366f1' };

export default function Payments() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    API.get('/orders').then((r) => setOrders(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.paymentStatus === filter);
  const totalPaid   = orders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.totalAmount, 0);
  const totalUnpaid = orders.filter((o) => o.paymentStatus === 'unpaid').reduce((s, o) => s + o.totalAmount, 0);

  return (
    <Layout title="Payments">
      <div style={{ display:'flex', gap:'18px', marginBottom:'28px', flexWrap:'wrap' }}>
        {[['Total Paid','₹'+totalPaid.toLocaleString('en-IN',{maximumFractionDigits:0}),'#10b981','💳'],
          ['Outstanding','₹'+totalUnpaid.toLocaleString('en-IN',{maximumFractionDigits:0}),'#f59e0b','⏳'],
          ['Total Orders',orders.length,'#6366f1','📦']].map(([label,val,color,icon])=>(
          <div key={label} style={{ background:'#fff', borderRadius:'14px', padding:'20px 24px', borderTop:`4px solid ${color}`, boxShadow:'0 2px 8px rgba(0,0,0,0.07)', flex:'1 1 150px' }}>
            <div style={{ fontSize:'1.3rem', marginBottom:'6px' }}>{icon}</div>
            <div style={{ fontSize:'0.8rem', color:'#64748b', marginBottom:'3px' }}>{label}</div>
            <div style={{ fontSize:'1.5rem', fontWeight:700, color:'#1e293b' }}>{val}</div>
          </div>
        ))}
      </div>

      <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'18px' }}>
          <h3 style={{ margin:0, color:'#1e293b' }}>Payment Records</h3>
          <div style={{ display:'flex', gap:'6px' }}>
            {['all','unpaid','paid'].map((f)=>(
              <button key={f} onClick={()=>setFilter(f)} style={{ padding:'6px 14px', borderRadius:'6px', border:'1px solid #e2e8f0', background:filter===f?'#1e293b':'#fff', color:filter===f?'#fff':'#64748b', cursor:'pointer', fontSize:'0.8rem', fontWeight:600, textTransform:'capitalize' }}>{f}</button>
            ))}
          </div>
        </div>

        {loading ? <p style={{ color:'#94a3b8' }}>Loading…</p> :
         filtered.length === 0 ? <p style={{ color:'#94a3b8' }}>No records found.</p> : (
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.85rem' }}>
            <thead><tr style={{ background:'#f8fafc', color:'#64748b' }}>
              {['Order ID','Amount','Method','Order Status','Payment','Date'].map((h)=><th key={h} style={{ padding:'10px 14px', textAlign:'left', fontWeight:600 }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filtered.map((o)=>(
                <tr key={o._id} style={{ borderTop:'1px solid #f1f5f9' }}>
                  <td style={{ padding:'11px 14px', fontWeight:700, color:'#1e293b' }}>#{o._id.slice(-6).toUpperCase()}</td>
                  <td style={{ padding:'11px 14px', fontWeight:700, color:'#1e293b' }}>₹{o.totalAmount?.toFixed(2)}</td>
                  <td style={{ padding:'11px 14px', color:'#475569' }}>{methodLabel[o.paymentMethod] || o.paymentMethod}</td>
                  <td style={{ padding:'11px 14px', textTransform:'capitalize', color:'#64748b' }}>{o.status}</td>
                  <td style={{ padding:'11px 14px' }}>
                    <span style={{ background:(payColor[o.paymentStatus]||'#94a3b8')+'22', color:payColor[o.paymentStatus]||'#94a3b8', padding:'3px 10px', borderRadius:'20px', fontWeight:600, fontSize:'0.78rem', textTransform:'capitalize' }}>{o.paymentStatus}</span>
                  </td>
                  <td style={{ padding:'11px 14px', color:'#94a3b8' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
