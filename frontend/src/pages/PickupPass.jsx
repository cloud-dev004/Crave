/**
 * CRAVE — Digital Pickup Pass Page
 * Shows order number, QR code (mock), and order details.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { getOrderApi } from '../api/orders.api.js';
import './PickupPass.css';

export default function PickupPass() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const initOrder = location.state?.order || null;
  const initNumber = location.state?.orderNumber || null;

  const [order, setOrder] = useState(initOrder);
  const [orderNumber, setOrderNumber] = useState(initNumber || initOrder?.orderNumber || '');
  const [loading, setLoading] = useState(!initOrder);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (order) return;
    if (!orderId) return;
    getOrderApi(orderId)
      .then((data) => {
        if (data) {
          setOrder(data);
          if (data.orderNumber) setOrderNumber(data.orderNumber);
        } else {
          setError('Order not found.');
        }
      })
      .catch((e) => setError(e.message || 'Failed to load order.'))
      .finally(() => setLoading(false));
  }, [orderId, order]);

  if (loading) {
    return (
      <div className="pickup-pass-page page-enter">
        <div className="skeleton" style={{ height: 400, borderRadius: 'var(--radius-xl)' }} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="pickup-pass-page page-enter">
        <div style={{ padding: '48px 0', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem' }}>🔍</div>
          <h2 style={{ marginTop: 16 }}>Order not found</h2>
          <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => navigate('/student/orders')}>
            My Orders
          </button>
        </div>
      </div>
    );
  }

  // Ensure only ready or completed orders show the pass properly, though we allow viewing it
  const isReady = order.status === 'ready';
  const isCompleted = order.status === 'completed';

  // Placeholder QR - in a real app, use a library like qrcode.react
  const qrMockUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${orderNumber || order._id}&color=f97316&bgcolor=13141a`;

  return (
    <div className="pickup-pass-page page-enter">
      <button className="pickup-back-btn" onClick={() => navigate(-1)} aria-label="Go back">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        Back to Tracking
      </button>

      <div className="pickup-card">
        <div className="pickup-card-header">
          <div className="pickup-brand">
            <span className="pickup-brand-icon">🔥</span>
            CRAVE
          </div>
          {isReady ? (
            <div className="pickup-status-pulse">
              <span className="dot dot-green" aria-hidden="true" />
              READY WHEN YOU ARE
            </div>
          ) : isCompleted ? (
            <div className="pickup-status-pulse pickup-status-pulse--done">
              <span className="dot dot-green" aria-hidden="true" />
              COLLECTED
            </div>
          ) : (
            <div className="pickup-status-pulse pickup-status-pulse--wait">
              <span className="dot dot-amber" aria-hidden="true" />
              PREPARING
            </div>
          )}
        </div>

        <div className="pickup-number-section">
          <div className="pickup-number">#{orderNumber || order._id?.slice(-6)}</div>
          <div className="pickup-window">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Show at counter
          </div>
        </div>

        <div className="pickup-qr-section">
          <div className={`pickup-qr-wrapper ${!isReady && !isCompleted ? 'pickup-qr-wrapper--blur' : ''}`}>
            <img src={qrMockUrl} alt="Order QR Code" className="pickup-qr-image" />
            {!isReady && !isCompleted && (
              <div className="pickup-qr-overlay">
                Available when ready
              </div>
            )}
          </div>
        </div>

        <div className="pickup-items-section">
          <div className="pickup-items-title">Order Items</div>
          <div className="pickup-items-list">
            {order.items?.map((it, idx) => (
              <div key={idx} className="pickup-item">
                <span>{it.name}</span>
                <span>× {it.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
