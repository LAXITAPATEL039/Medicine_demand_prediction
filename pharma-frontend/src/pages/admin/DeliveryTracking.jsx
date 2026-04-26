import { useState, useEffect } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import API from '../../services/api';

const statusColors = { pending: '#f59e0b', processing: '#38bdf8', shipped: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444' };

export default function DeliveryTracking() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/orders')
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout title="Delivery Tracking">
      <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>All System Orders</h3>
        {loading ? <p style={{ color: '#64748b' }}>Loading...</p> : 
         orders.length === 0 ? <p style={{ color: '#64748b' }}>No orders found.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#64748b', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Order ID</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Pharmacist</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Total Value</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Delivery Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Payment</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', color: '#1e293b', fontWeight: 700 }}>#{o._id.slice(-6).toUpperCase()}</td>
                  <td style={{ padding: '14px 16px' }}>{o.pharmacistId?.pharmacyName || o.pharmacistId?.name || 'Unknown'}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600 }}>₹{o.totalAmount?.toFixed(2)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ background: (statusColors[o.status] || '#94a3b8') + '22', color: statusColors[o.status] || '#94a3b8', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 700, textTransform: 'capitalize' }}>
                      {o.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textTransform: 'capitalize', color: o.paymentStatus === 'paid' ? '#10b981' : '#f59e0b', fontWeight: 600 }}>{o.paymentStatus}</td>
                  <td style={{ padding: '14px 16px', color: '#64748b' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
