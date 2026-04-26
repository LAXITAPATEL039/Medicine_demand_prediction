import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

export default function SubscriptionPaywall() {
  const { user, login } = useAuth(); // We'll need a way to refresh user state
  const navigate = useNavigate();
  const [method, setMethod] = useState('upi');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role === 'admin') navigate('/admin');
    if (user?.premiumStatus === 'premium') navigate('/dashboard');
  }, [user, navigate]);

  const amount = user?.role === 'manufacturer' ? 500 : 400;

  const handlePayment = async () => {
    setLoading(true);
    try {
      await API.post('/auth/subscribe');
      window.location.href = '/dashboard'; 
    } catch (err) {
      alert(`Payment failed: ${err.response?.data?.message || err.message}`);
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', fontFamily: "'Inter', sans-serif" }}>
      <div style={{ background: '#fff', borderRadius: '24px', padding: '40px', width: '100%', maxWidth: '800px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        
        {/* Left Side: Pitch */}
        <div style={{ flex: '1 1 300px' }}>
          <div style={{ background: 'linear-gradient(135deg, #fef2f2, #fff1f2)', display: 'inline-block', padding: '8px 16px', borderRadius: '20px', color: '#e11d48', fontWeight: 700, fontSize: '0.85rem', marginBottom: '20px' }}>
            Subscription Required
          </div>
          <h1 style={{ fontSize: '2.2rem', color: '#1e293b', margin: '0 0 16px', lineHeight: 1.2 }}>Unlock the {user.role === 'manufacturer' ? 'Manufacturer' : 'Pharmacist'} Dashboard</h1>
          <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: 1.5, marginBottom: '32px' }}>
            Your account has been approved! To access inventory management, order tracking, and AI demand predictions, please activate your monthly subscription.
          </p>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '32px' }}>
            <span style={{ fontSize: '3rem', fontWeight: 800, color: '#1e293b', letterSpacing: '-1px' }}>₹{amount}</span>
            <span style={{ fontSize: '1.2rem', color: '#94a3b8', fontWeight: 600 }}>/ month</span>
          </div>

          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {['Unlimited Order Processing', 'Automated ML Demand Predictions', 'Bulk CSV Sales Uploads', 'Real-time Analytics & Tracking', '24/7 Priority Support'].map((feat, i) => (
              <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px', color: '#334155', fontWeight: 500 }}>
                <span style={{ background: '#dcfce7', color: '#16a34a', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 }}>✓</span>
                {feat}
              </li>
            ))}
          </ul>
        </div>

        {/* Right Side: Checkout */}
        <div style={{ flex: '1 1 300px', background: '#f8fafc', borderRadius: '16px', padding: '32px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ margin: '0 0 20px', color: '#1e293b', fontSize: '1.2rem' }}>Select Payment Method</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
            {[
              { id: 'upi', label: 'UPI (GPay, PhonePe, Paytm)', icon: '📱' },
              { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
              { id: 'netbanking', label: 'Net Banking', icon: '🏦' },
            ].map(m => (
              <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: method === m.id ? '#eff6ff' : '#fff', border: `2px solid ${method === m.id ? '#3b82f6' : '#e2e8f0'}`, borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s' }}>
                <input type="radio" name="payment" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} style={{ width: '18px', height: '18px', accentColor: '#3b82f6' }} />
                <span style={{ fontSize: '1.2rem' }}>{m.icon}</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>{m.label}</span>
              </label>
            ))}
          </div>

          <div style={{ borderTop: '2px dashed #cbd5e1', paddingTop: '24px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
              <span>Subtotal</span><span>₹{amount}.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
              <span>Tax (18% GST)</span><span>₹{(amount * 0.18).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', color: '#1e293b', fontWeight: 800, fontSize: '1.2rem' }}>
              <span>Total Due</span><span>₹{(amount * 1.18).toFixed(2)}</span>
            </div>
          </div>

          <button onClick={handlePayment} disabled={loading} style={{ width: '100%', padding: '16px', background: loading ? '#94a3b8' : '#1e293b', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '1.1rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(30, 41, 59, 0.2)' }}>
            {loading ? 'Processing...' : `Pay ₹${(amount * 1.18).toFixed(2)} Securely`}
          </button>
          <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem', marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            🔒 Secured by 256-bit encryption
          </p>
        </div>

      </div>
    </div>
  );
}
