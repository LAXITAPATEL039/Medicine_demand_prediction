import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import API from '../../services/api';

const statusColor = { pending:'#f59e0b', approved:'#10b981', shipped:'#38bdf8', delivered:'#6366f1', cancelled:'#ef4444' };
const inputStyle = { padding:'9px 12px', border:'1.5px solid #e2e8f0', borderRadius:'8px', fontSize:'0.88rem', outline:'none', background:'#fff' };

export default function Orders() {
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([{ medicineId:'', quantity:'' }]);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('place');

  useEffect(() => {
    API.get('/medicines').then((r) => setMedicines(r.data)).catch(() => {});
    fetchOrders();
  }, []);

  const fetchOrders = () => API.get('/orders').then((r) => setOrders(r.data)).catch(() => {});
  const updateCart = (i, field, val) => { const u=[...cart]; u[i][field]=val; setCart(u); };
  const addRow = () => setCart([...cart, { medicineId:'', quantity:'' }]);
  const removeRow = (i) => setCart(cart.filter((_,idx)=>idx!==i));
  const getStock = (id) => medicines.find((m)=>m._id===id)?.stock ?? '—';
  const getPrice = (id) => medicines.find((m)=>m._id===id)?.pricePerUnit ?? 0;
  const totalAmount = cart.reduce((s,r)=>s+(parseInt(r.quantity)||0)*getPrice(r.medicineId),0);

  const validate = () => {
    for (const row of cart) {
      if (!row.medicineId) return 'Please select a medicine for each row';
      const qty = Number(row.quantity);
      if (!row.quantity || qty<=0 || !Number.isInteger(qty)) return 'Quantity must be a positive whole number';
      const stock = getStock(row.medicineId);
      if (stock!=='—' && qty>stock) return `Quantity exceeds available stock (${stock})`;
    }
    return null;
  };

  const submit = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    const err = validate(); if (err) return setError(err);
    setLoading(true);
    try {
      await API.post('/orders',{ items:cart.map((r)=>({ medicineId:r.medicineId, quantity:parseInt(r.quantity) })), paymentMethod, notes });
      setSuccess('✅ Order placed! Admin and manufacturer have been notified.');
      setCart([{ medicineId:'', quantity:'' }]); setNotes('');
      fetchOrders(); setTab('history');
    } catch(err){ setError(err.response?.data?.message||'Order failed'); }
    finally { setLoading(false); }
  };

  const cancelOrder = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    try { await API.patch(`/orders/${id}/cancel`); fetchOrders(); }
    catch(err){ alert(err.response?.data?.message||'Cannot cancel'); }
  };

  return (
    <Layout title="Orders">
      <div style={{ display:'flex', gap:'8px', marginBottom:'24px' }}>
        {[['place','🛒 Place Order'],['history','📋 History']].map(([t,label])=>(
          <button key={t} onClick={()=>setTab(t)} style={{ padding:'9px 22px', borderRadius:'8px', border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.88rem',
            background:tab===t?'linear-gradient(135deg,#38bdf8,#6366f1)':'#fff', color:tab===t?'#fff':'#64748b', boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>{label}</button>
        ))}
      </div>

      {tab==='place' && (
        <div style={{ background:'#fff', borderRadius:'14px', padding:'28px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', maxWidth:'760px' }}>
          <h3 style={{ margin:'0 0 20px', color:'#1e293b' }}>New Medicine Order</h3>
          {error && <div style={{ background:'#fef2f2', border:'1px solid #fca5a5', color:'#dc2626', padding:'10px', borderRadius:'8px', marginBottom:'14px', fontSize:'0.85rem' }}>{error}</div>}
          {success && <div style={{ background:'#f0fdf4', border:'1px solid #86efac', color:'#16a34a', padding:'10px', borderRadius:'8px', marginBottom:'14px', fontSize:'0.85rem' }}>{success}</div>}
          <form onSubmit={submit}>
            {cart.map((row,i)=>{
              const qty=parseInt(row.quantity)||0, stock=getStock(row.medicineId), price=getPrice(row.medicineId);
              const qtyErr=row.quantity&&(qty<=0||!Number.isInteger(Number(row.quantity)));
              const stockErr=stock!=='—'&&qty>stock;
              return (
                <div key={i} style={{ display:'grid', gridTemplateColumns:'2fr 1fr auto', gap:'10px', alignItems:'start', marginBottom:'10px' }}>
                  <select value={row.medicineId} onChange={(e)=>updateCart(i,'medicineId',e.target.value)} style={{ ...inputStyle, width:'100%' }}>
                    <option value="">Select Medicine</option>
                    {medicines.map((m)=><option key={m._id} value={m._id}>{m.name} — ₹{m.pricePerUnit} (Stock: {m.stock})</option>)}
                  </select>
                  <div>
                    <input type="number" min="1" placeholder="Qty" value={row.quantity} onChange={(e)=>updateCart(i,'quantity',e.target.value)}
                      style={{ ...inputStyle, width:'100%', borderColor:(qtyErr||stockErr)?'#ef4444':'#e2e8f0' }}/>
                    {qtyErr && <div style={{ color:'#ef4444', fontSize:'0.74rem', marginTop:'3px' }}>Must be ≥ 1</div>}
                    {stockErr && <div style={{ color:'#ef4444', fontSize:'0.74rem', marginTop:'3px' }}>Exceeds stock ({stock})</div>}
                    {row.medicineId&&qty>0&&!qtyErr&&!stockErr && <div style={{ color:'#10b981', fontSize:'0.74rem', marginTop:'3px' }}>₹{(qty*price).toFixed(2)}</div>}
                  </div>
                  <button type="button" onClick={()=>removeRow(i)} disabled={cart.length===1}
                    style={{ padding:'9px 12px', border:'1px solid #fca5a5', background:'#fef2f2', color:'#ef4444', borderRadius:'8px', cursor:'pointer', fontWeight:700 }}>✕</button>
                </div>
              );
            })}
            <button type="button" onClick={addRow} style={{ padding:'7px 16px', border:'1.5px dashed #6366f1', background:'#f5f3ff', color:'#6366f1', borderRadius:'8px', cursor:'pointer', fontSize:'0.85rem', fontWeight:600, marginBottom:'18px' }}>+ Add Row</button>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px', marginBottom:'14px' }}>
              <div>
                <label style={{ display:'block', fontSize:'0.82rem', fontWeight:600, color:'#374151', marginBottom:'5px' }}>Payment Method</label>
                <select value={paymentMethod} onChange={(e)=>setPaymentMethod(e.target.value)} style={{ ...inputStyle, width:'100%' }}>
                  <option value="cod">Cash on Delivery</option>
                  <option value="razorpay">Razorpay</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label style={{ display:'block', fontSize:'0.82rem', fontWeight:600, color:'#374151', marginBottom:'5px' }}>Notes</label>
                <input value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Optional…" style={{ ...inputStyle, width:'100%' }}/>
              </div>
            </div>
            <div style={{ background:'#f8fafc', borderRadius:'10px', padding:'13px 18px', marginBottom:'18px', display:'flex', justifyContent:'space-between' }}>
              <span style={{ color:'#64748b', fontWeight:600 }}>Order Total</span>
              <span style={{ fontSize:'1.25rem', fontWeight:700, color:'#1e293b' }}>₹{totalAmount.toFixed(2)}</span>
            </div>
            <button type="submit" disabled={loading} style={{ width:'100%', padding:'12px', background:loading?'#94a3b8':'linear-gradient(135deg,#38bdf8,#6366f1)', color:'#fff', border:'none', borderRadius:'10px', fontWeight:700, fontSize:'1rem', cursor:loading?'not-allowed':'pointer' }}>
              {loading?'Placing…':'📦 Place Order'}
            </button>
          </form>
        </div>
      )}

      {tab==='history' && (
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', overflowX:'auto' }}>
          <h3 style={{ margin:'0 0 16px', color:'#1e293b' }}>Order History</h3>
          {orders.length===0 ? <p style={{ color:'#94a3b8' }}>No orders yet.</p> : (
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.85rem' }}>
              <thead><tr style={{ background:'#f8fafc', color:'#64748b' }}>
                {['Order ID','Items','Total','Payment','Status','Date','Action'].map((h)=><th key={h} style={{ padding:'10px 14px', textAlign:'left', fontWeight:600 }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {orders.map((o)=>(
                  <tr key={o._id} style={{ borderTop:'1px solid #f1f5f9' }}>
                    <td style={{ padding:'11px 14px', fontWeight:700, color:'#1e293b' }}>#{o._id.slice(-6).toUpperCase()}</td>
                    <td style={{ padding:'11px 14px', color:'#475569' }}>{o.items?.map((i)=>`${i.medicineName} ×${i.quantity}`).join(', ')}</td>
                    <td style={{ padding:'11px 14px', color:'#10b981', fontWeight:600 }}>₹{o.totalAmount?.toFixed(2)}</td>
                    <td style={{ padding:'11px 14px', color:'#64748b', textTransform:'capitalize' }}>{o.paymentMethod?.replace('_',' ')}</td>
                    <td style={{ padding:'11px 14px' }}><span style={{ background:(statusColor[o.status]||'#94a3b8')+'22', color:statusColor[o.status]||'#94a3b8', padding:'3px 10px', borderRadius:'20px', fontWeight:600, fontSize:'0.78rem' }}>{o.status}</span></td>
                    <td style={{ padding:'11px 14px', color:'#94a3b8' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                    <td style={{ padding:'11px 14px' }}>{o.status==='pending'&&<button onClick={()=>cancelOrder(o._id)} style={{ padding:'4px 10px', border:'1px solid #fca5a5', background:'#fef2f2', color:'#ef4444', borderRadius:'6px', cursor:'pointer', fontSize:'0.78rem', fontWeight:600 }}>Cancel</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </Layout>
  );
}
