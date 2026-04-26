import { useState, useEffect, useRef } from 'react';
import Layout from '../../components/layout/Layout';
import API from '../../services/api';

const inputStyle = { padding:'9px 12px', border:'1.5px solid #e2e8f0', borderRadius:'8px', fontSize:'0.88rem', outline:'none', background:'#fff', width:'100%', boxSizing:'border-box' };
const EMPTY_ENTRY = { medicineName:'', company:'', quantity:'', unitPrice:'', isOurManufacturer:false };

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [entries, setEntries] = useState([{ ...EMPTY_ENTRY }]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('manual');
  const [csvFile, setCsvFile] = useState(null);
  const [csvErrors, setCsvErrors] = useState([]);
  const fileRef = useRef();

  useEffect(() => { API.get('/sales').then((r)=>setSales(r.data)).catch(()=>{}); }, []);

  const updateEntry = (i, field, val) => { const u=[...entries]; u[i][field]=val; setEntries(u); };
  const addEntry = () => setEntries([...entries, { ...EMPTY_ENTRY }]);
  const removeEntry = (i) => setEntries(entries.filter((_,idx)=>idx!==i));

  const validateEntries = () => {
    for (const e of entries) {
      if (!e.medicineName.trim()) return 'Medicine name is required';
      if (!e.company.trim()) return 'Company is required';
      const qty = Number(e.quantity);
      if (!e.quantity || qty <= 0 || !Number.isInteger(qty)) return 'Quantity must be a positive whole number';
      if (e.unitPrice < 0 || isNaN(Number(e.unitPrice))) return 'Unit price cannot be negative';
    }
    return null;
  };

  const submitManual = async (e) => {
    e.preventDefault(); setError(''); setSuccess('');
    const err = validateEntries(); if (err) return setError(err);
    setLoading(true);
    try {
      await API.post('/sales/manual', { date, entries: entries.map((e)=>({ ...e, quantity:parseInt(e.quantity), unitPrice:parseFloat(e.unitPrice) })) });
      setSuccess('✅ Sales recorded successfully!');
      setEntries([{ ...EMPTY_ENTRY }]);
      API.get('/sales').then((r)=>setSales(r.data)).catch(()=>{});
    } catch(err){ setError(err.response?.data?.message||'Failed to save'); }
    finally { setLoading(false); }
  };

  const submitCSV = async (e) => {
    e.preventDefault(); setError(''); setSuccess(''); setCsvErrors([]);
    if (!csvFile) return setError('Please select a CSV file');
    setLoading(true);
    const fd = new FormData(); fd.append('csvFile', csvFile);
    try {
      const { data } = await API.post('/sales/upload-csv', fd, { headers:{ 'Content-Type':'multipart/form-data' } });
      setSuccess(`✅ ${data.message}`);
      if (data.errors?.length) setCsvErrors(data.errors);
      setCsvFile(null); if (fileRef.current) fileRef.current.value='';
      API.get('/sales').then((r)=>setSales(r.data)).catch(()=>{});
    } catch(err){ setError(err.response?.data?.message||'CSV upload failed'); }
    finally { setLoading(false); }
  };

  const totalRevenue = sales.reduce((s,r)=>s+(r.totalRevenue||0), 0);

  return (
    <Layout title="Daily Sales">
      <div style={{ display:'flex', gap:'8px', marginBottom:'24px' }}>
        {[['manual','✏️ Manual Entry'],['csv','📂 CSV Upload'],['history','📊 History']].map(([t,label])=>(
          <button key={t} onClick={()=>setTab(t)} style={{ padding:'9px 20px', borderRadius:'8px', border:'none', cursor:'pointer', fontWeight:600, fontSize:'0.85rem',
            background:tab===t?'linear-gradient(135deg,#38bdf8,#6366f1)':'#fff', color:tab===t?'#fff':'#64748b', boxShadow:'0 1px 4px rgba(0,0,0,0.07)' }}>{label}</button>
        ))}
      </div>

      {tab==='manual' && (
        <div style={{ background:'#fff', borderRadius:'14px', padding:'28px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', maxWidth:'800px' }}>
          <h3 style={{ margin:'0 0 20px', color:'#1e293b' }}>Manual Sales Entry</h3>
          {error && <div style={{ background:'#fef2f2', border:'1px solid #fca5a5', color:'#dc2626', padding:'10px', borderRadius:'8px', marginBottom:'14px', fontSize:'0.85rem' }}>{error}</div>}
          {success && <div style={{ background:'#f0fdf4', border:'1px solid #86efac', color:'#16a34a', padding:'10px', borderRadius:'8px', marginBottom:'14px', fontSize:'0.85rem' }}>{success}</div>}
          <form onSubmit={submitManual}>
            <div style={{ marginBottom:'16px' }}>
              <label style={{ display:'block', fontSize:'0.82rem', fontWeight:600, color:'#374151', marginBottom:'5px' }}>Date</label>
              <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} style={{ ...inputStyle, maxWidth:'200px' }}/>
            </div>
            {entries.map((entry,i)=>(
              <div key={i} style={{ background:'#f8fafc', borderRadius:'10px', padding:'14px', marginBottom:'10px' }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 80px 80px auto', gap:'10px', alignItems:'end' }}>
                  <div>
                    <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#64748b', marginBottom:'4px' }}>Medicine Name *</label>
                    <input value={entry.medicineName} onChange={(e)=>updateEntry(i,'medicineName',e.target.value)} placeholder="e.g. Paracetamol" style={inputStyle}/>
                  </div>
                  <div>
                    <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#64748b', marginBottom:'4px' }}>Company *</label>
                    <input value={entry.company} onChange={(e)=>updateEntry(i,'company',e.target.value)} placeholder="e.g. ABC Pharma" style={inputStyle}/>
                  </div>
                  <div>
                    <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#64748b', marginBottom:'4px' }}>Qty *</label>
                    <input type="number" min="1" value={entry.quantity} onChange={(e)=>updateEntry(i,'quantity',e.target.value)} style={{ ...inputStyle, borderColor:entry.quantity&&Number(entry.quantity)<=0?'#ef4444':'#e2e8f0' }}/>
                  </div>
                  <div>
                    <label style={{ display:'block', fontSize:'0.78rem', fontWeight:600, color:'#64748b', marginBottom:'4px' }}>Unit Price ₹</label>
                    <input type="number" min="0" step="0.01" value={entry.unitPrice} onChange={(e)=>updateEntry(i,'unitPrice',e.target.value)} style={inputStyle}/>
                  </div>
                  <button type="button" onClick={()=>removeEntry(i)} disabled={entries.length===1} style={{ padding:'9px 12px', border:'1px solid #fca5a5', background:'#fef2f2', color:'#ef4444', borderRadius:'8px', cursor:'pointer', fontWeight:700 }}>✕</button>
                </div>
                <label style={{ display:'flex', alignItems:'center', gap:'8px', marginTop:'10px', fontSize:'0.82rem', color:'#475569', cursor:'pointer' }}>
                  <input type="checkbox" checked={entry.isOurManufacturer} onChange={(e)=>updateEntry(i,'isOurManufacturer',e.target.checked)}/>
                  Our Manufacturer
                </label>
                {entry.quantity>0&&entry.unitPrice>=0&&
                  <div style={{ fontSize:'0.78rem', color:'#10b981', marginTop:'4px' }}>Subtotal: ₹{(Number(entry.quantity)*Number(entry.unitPrice)).toFixed(2)}</div>}
              </div>
            ))}
            <button type="button" onClick={addEntry} style={{ padding:'7px 16px', border:'1.5px dashed #6366f1', background:'#f5f3ff', color:'#6366f1', borderRadius:'8px', cursor:'pointer', fontSize:'0.85rem', fontWeight:600, marginBottom:'18px' }}>+ Add Entry</button>
            <button type="submit" disabled={loading} style={{ width:'100%', padding:'12px', background:loading?'#94a3b8':'linear-gradient(135deg,#10b981,#6366f1)', color:'#fff', border:'none', borderRadius:'10px', fontWeight:700, fontSize:'1rem', cursor:loading?'not-allowed':'pointer' }}>
              {loading?'Saving…':'💾 Save Sales'}
            </button>
          </form>
        </div>
      )}

      {tab==='csv' && (
        <div style={{ background:'#fff', borderRadius:'14px', padding:'28px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', maxWidth:'600px' }}>
          <h3 style={{ margin:'0 0 8px', color:'#1e293b' }}>CSV Upload</h3>
          <div style={{ background:'#f0fdf4', border:'1px solid #86efac', borderRadius:'8px', padding:'14px', marginBottom:'20px', fontSize:'0.82rem', color:'#15803d' }}>
            <strong>Required CSV Columns:</strong><br/>
            <code>medicine_name, company, quantity, unit_price, date, is_our_manufacturer</code><br/><br/>
            <strong>Example row:</strong><br/>
            <code>Paracetamol, ABC Pharma, 100, 5.50, 2026-04-25, false</code>
          </div>
          {error && <div style={{ background:'#fef2f2', border:'1px solid #fca5a5', color:'#dc2626', padding:'10px', borderRadius:'8px', marginBottom:'14px', fontSize:'0.85rem' }}>{error}</div>}
          {success && <div style={{ background:'#f0fdf4', border:'1px solid #86efac', color:'#16a34a', padding:'10px', borderRadius:'8px', marginBottom:'14px', fontSize:'0.85rem' }}>{success}</div>}
          {csvErrors.length>0 && <div style={{ background:'#fffbeb', border:'1px solid #fcd34d', borderRadius:'8px', padding:'10px', marginBottom:'14px', fontSize:'0.82rem', color:'#92400e' }}><strong>Warnings:</strong>{csvErrors.map((e,i)=><div key={i}>• {e}</div>)}</div>}
          <form onSubmit={submitCSV}>
            <input ref={fileRef} type="file" accept=".csv" onChange={(e)=>setCsvFile(e.target.files[0])}
              style={{ width:'100%', padding:'8px', border:'1.5px dashed #cbd5e1', borderRadius:'8px', marginBottom:'16px', boxSizing:'border-box', background:'#f8fafc' }}/>
            <button type="submit" disabled={loading} style={{ width:'100%', padding:'12px', background:loading?'#94a3b8':'linear-gradient(135deg,#38bdf8,#6366f1)', color:'#fff', border:'none', borderRadius:'10px', fontWeight:700, cursor:loading?'not-allowed':'pointer' }}>
              {loading?'Uploading…':'📂 Upload CSV'}
            </button>
          </form>
        </div>
      )}

      {tab==='history' && (
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
            <h3 style={{ margin:0, color:'#1e293b' }}>Sales History</h3>
            <span style={{ color:'#10b981', fontWeight:700, fontSize:'1rem' }}>Total: ₹{totalRevenue.toLocaleString('en-IN',{maximumFractionDigits:0})}</span>
          </div>
          {sales.length===0 ? <p style={{ color:'#94a3b8' }}>No sales recorded yet.</p> : sales.map((s)=>(
            <div key={s._id} style={{ border:'1px solid #f1f5f9', borderRadius:'10px', padding:'14px', marginBottom:'10px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
                <span style={{ fontWeight:700, color:'#1e293b', fontSize:'0.88rem' }}>{new Date(s.date).toLocaleDateString('en-IN')}</span>
                <span style={{ color:'#10b981', fontWeight:700 }}>₹{s.totalRevenue?.toFixed(2)}</span>
              </div>
              {s.entries?.map((e,i)=>(
                <div key={i} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.82rem', color:'#64748b', padding:'4px 0', borderTop:'1px solid #f8fafc' }}>
                  <span>{e.medicineName} ({e.company}) {e.isOurManufacturer?'🏭':''}</span>
                  <span>×{e.quantity} @ ₹{e.unitPrice} = ₹{e.totalValue?.toFixed(2)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
