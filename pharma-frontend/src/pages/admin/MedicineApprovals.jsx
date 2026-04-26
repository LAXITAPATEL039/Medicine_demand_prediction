import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import API from '../../services/api';

export default function MedicineApprovals() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ocrScanning, setOcrScanning] = useState(null);

  const fetchPending = () => {
    setLoading(true);
    API.get('/admin/medicines/pending')
      .then(r => setMedicines(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPending(); }, []);

  const simulateOCR = (id) => {
    setOcrScanning(id);
    setTimeout(() => {
      setMedicines(medicines.map(m => m._id === id ? { ...m, ocrStatus: 'verified' } : m));
      setOcrScanning(null);
    }, 2500); // simulate 2.5s scan
  };

  const updateStatus = async (id, status) => {
    try {
      await API.patch(`/admin/medicines/${id}/status`, { status });
      setMedicines(medicines.filter(m => m._id !== id));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <AdminLayout title="Medicine Approvals">
      <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '16px 20px', marginBottom: '24px', fontSize: '0.88rem', color: '#0369a1' }}>
        🤖 <strong>OCR Verification Simulator</strong> — In a production environment, clicking "Run OCR" would scan the uploaded Government Certificate using an external API to verify authenticity.
      </div>

      <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>Pending New Medicines</h3>
        {loading ? <p style={{ color: '#64748b' }}>Loading...</p> : 
         medicines.length === 0 ? <p style={{ color: '#64748b' }}>No pending medicine approvals.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Medicine</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Manufacturer</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Certificate</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>OCR Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map(m => (
                <tr key={m._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', color: '#1e293b', fontWeight: 600 }}>
                    {m.name} <br/><span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 400 }}>Category: {m.category}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>{m.manufacturer?.pharmacyName || m.manufacturerName || 'Unknown'}</td>
                  <td style={{ padding: '14px 16px' }}>
                    {m.certificateFile ? (
                      <a href={`http://localhost:5000/${m.certificateFile.replace('\\', '/')}`} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', fontWeight: 600, textDecoration: 'underline' }}>View Cert</a>
                    ) : <span style={{ color: '#ef4444' }}>Missing</span>}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    {m.ocrStatus === 'pending' && (
                      <button onClick={() => simulateOCR(m._id)} disabled={ocrScanning === m._id} style={{ padding: '4px 12px', background: ocrScanning === m._id ? '#e2e8f0' : '#8b5cf6', color: ocrScanning === m._id ? '#64748b' : '#fff', border: 'none', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700, cursor: ocrScanning === m._id ? 'wait' : 'pointer' }}>
                        {ocrScanning === m._id ? 'Scanning...' : '▶ Run OCR'}
                      </button>
                    )}
                    {m.ocrStatus === 'verified' && <span style={{ background: '#dcfce7', color: '#16a34a', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>✅ Verified</span>}
                    {m.ocrStatus === 'fake' && <span style={{ background: '#fee2e2', color: '#dc2626', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700 }}>❌ Fake/Failed</span>}
                  </td>
                  <td style={{ padding: '14px 16px', display: 'flex', gap: '8px' }}>
                    <button onClick={() => updateStatus(m._id, 'approved')} disabled={m.ocrStatus !== 'verified'} style={{ padding: '6px 14px', background: m.ocrStatus === 'verified' ? '#10b981' : '#a7f3d0', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: m.ocrStatus === 'verified' ? 'pointer' : 'not-allowed' }}>Approve</button>
                    <button onClick={() => updateStatus(m._id, 'rejected')} style={{ padding: '6px 14px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Reject</button>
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
