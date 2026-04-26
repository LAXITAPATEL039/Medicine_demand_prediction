import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import API from '../../services/api';

export default function DemandPrediction() {
  const [sales, setSales] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loadingSales, setLoadingSales] = useState(true);
  const [runningML, setRunningML] = useState(false);
  const [mlError, setMlError] = useState('');

  useEffect(() => {
    API.get('/sales')
      .then((r) => setSales(r.data))
      .catch(() => {})
      .finally(() => setLoadingSales(false));
  }, []);

  const medicineTotals = {};
  sales.forEach((s) => s.entries?.forEach((e) => {
    if (!medicineTotals[e.medicineName]) medicineTotals[e.medicineName] = 0;
    medicineTotals[e.medicineName] += e.quantity;
  }));
  const sorted = Object.entries(medicineTotals).sort((a, b) => b[1] - a[1]);
  const maxQty = sorted[0]?.[1] || 1;

  const runPrediction = async () => {
    setRunningML(true);
    setMlError('');
    try {
      const response = await API.get('/ml/predict');
      setPrediction(response.data);
    } catch (err) {
      setMlError(err.response?.data?.message || 'Failed to connect to ML engine.');
    } finally {
      setRunningML(false);
    }
  };

  return (
    <Layout title="Demand Prediction">
      <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:'12px', padding:'16px 20px', marginBottom:'24px', fontSize:'0.88rem', color:'#166534' }}>
        🤖 <strong>AI/ML Demand Prediction Active</strong> — Our Random Forest Regressor engine analyzes lag features and seasonality to forecast demand.
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'24px' }}>
        {/* Historical trend */}
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' }}>
          <h3 style={{ margin:'0 0 16px', color:'#1e293b' }}>Historical Top Medicines</h3>
          {loadingSales ? <p style={{ color:'#94a3b8' }}>Loading…</p> :
           sorted.length === 0 ? <p style={{ color:'#94a3b8' }}>No sales data yet.</p> :
           sorted.slice(0, 8).map(([name, qty]) => (
            <div key={name} style={{ marginBottom:'14px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'5px', fontSize:'0.85rem' }}>
                <span style={{ fontWeight:600, color:'#1e293b' }}>{name}</span>
                <span style={{ color:'#6366f1', fontWeight:700 }}>{qty} units</span>
              </div>
              <div style={{ background:'#f1f5f9', borderRadius:'4px', height:'8px', overflow:'hidden' }}>
                <div style={{ width:`${(qty/maxQty)*100}%`, background:'linear-gradient(90deg,#38bdf8,#6366f1)', height:'100%', borderRadius:'4px', transition:'width 0.5s' }}/>
              </div>
            </div>
          ))}
        </div>

        {/* Predicted demand output */}
        <div style={{ background:'#fff', borderRadius:'14px', padding:'24px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)' }}>
          <h3 style={{ margin:'0 0 16px', color:'#1e293b' }}>30-Day ML Demand Forecast</h3>
          
          {mlError && <div style={{ background:'#fef2f2', color:'#ef4444', padding:'10px', borderRadius:'8px', marginBottom:'16px', fontSize:'0.85rem' }}>{mlError}</div>}

          {!prediction ? (
            <div style={{ background:'linear-gradient(135deg,#f5f3ff,#ede9fe)', borderRadius:'12px', padding:'28px', textAlign:'center', marginBottom:'20px' }}>
              <div style={{ fontSize:'2.5rem', marginBottom:'8px' }}>🧠</div>
              <div style={{ fontWeight:700, color:'#6366f1', fontSize:'1rem', marginBottom:'6px' }}>Ready to Forecast</div>
              <div style={{ color:'#7c3aed', fontSize:'0.85rem' }}>The Random Forest model will generate a 30-day demand forecast.</div>
            </div>
          ) : (
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize:'0.82rem', color:'#10b981', fontWeight: 700, marginBottom:'12px' }}>📊 Machine Learning Forecast Results:</div>
              {prediction.totals.sort((a,b) => b.predicted_quantity - a.predicted_quantity).slice(0, 6).map((item, i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', padding:'9px 0', borderBottom:'1px solid #f1f5f9', fontSize:'0.85rem' }}>
                  <span style={{ color:'#475569', fontWeight: 600 }}>{item.medicine}</span>
                  <span style={{ fontWeight:700, color:'#8b5cf6' }}>{item.predicted_quantity} expected units</span>
                </div>
              ))}
            </div>
          )}

          <button onClick={runPrediction} disabled={runningML} style={{ width:'100%', padding:'12px', marginTop:'10px', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', color:'#fff', border:'none', borderRadius:'8px', fontWeight:700, cursor: runningML ? 'wait' : 'pointer', transition:'all 0.2s', boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)' }}>
            {runningML ? '⚙️ Running ML Engine...' : '🚀 Generate Prediction'}
          </button>
        </div>
      </div>
    </Layout>
  );
}
