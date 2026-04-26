import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import API from '../../services/api';

export default function GlobalSales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/sales')
      .then(r => setSales(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = sales.reduce((sum, s) => sum + (s.totalRevenue || 0), 0);

  return (
    <AdminLayout title="Global Sales">
      <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, color: '#1e293b' }}>Aggregated Daily Sales</h3>
          <span style={{ color: '#10b981', fontWeight: 700, fontSize: '1.2rem' }}>Total System Revenue: ₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
        </div>

        {loading ? <p style={{ color: '#64748b' }}>Loading...</p> : 
         sales.length === 0 ? <p style={{ color: '#64748b' }}>No sales records found.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Reported By</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Source</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Total Value</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Items</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(s => (
                <tr key={s._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', color: '#1e293b', fontWeight: 600 }}>{new Date(s.date).toLocaleDateString('en-IN')}</td>
                  <td style={{ padding: '14px 16px' }}>
                    {s.pharmacistId?.name || 'Unknown'} <br/>
                    <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'capitalize' }}>{s.pharmacistId?.role || 'user'}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', textTransform: 'uppercase' }}>{s.source}</span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#10b981', fontWeight: 700 }}>₹{s.totalRevenue?.toFixed(2)}</td>
                  <td style={{ padding: '14px 16px', color: '#64748b', fontSize: '0.85rem' }}>
                    {s.entries?.length} unique items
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
