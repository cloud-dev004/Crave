/**
 * CRAVE — Track Order Card Component
 * Compact, interactive card for guest students to lookup live order status.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { trackOrderApi, trackActiveOrdersApi, deleteOrderApi } from '../../api/orders.api.js';
import { useToast } from '../../context/ToastContext.jsx';
import './TrackOrderCard.css';

export default function TrackOrderCard() {
  const navigate = useNavigate();
  const toast = useToast();

  const [orderNumber, setOrderNumber] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [activeOrders, setActiveOrders] = useState([]);
  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Auto-fill roll number if previously saved in localStorage
  useEffect(() => {
    const savedRoll = localStorage.getItem('crave_guest_roll');
    if (savedRoll) {
      setRollNumber(savedRoll);
    }
  }, []);

  const openOrderTracking = (order, cleanRollNum) => {
    const targetId = order.orderNumber || order._id;
    navigate(`/student/orders/${targetId}`, {
      state: {
        rollNumber: cleanRollNum,
        orderNumber: order.orderNumber || targetId,
        order,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setActiveOrders([]);

    const cleanOrderNum = orderNumber.trim();
    const cleanRollNum = rollNumber.trim();

    if (!cleanRollNum) {
      setError('Please enter your Roll Number.');
      return;
    }

    setLoading(true);
    try {
      // Save roll number for seamless future lookups
      localStorage.setItem('crave_guest_roll', cleanRollNum);

      if (cleanOrderNum) {
        const order = await trackOrderApi(cleanOrderNum, cleanRollNum);
        openOrderTracking(order, cleanRollNum);
      } else {
        const orders = await trackActiveOrdersApi(cleanRollNum);
        if (!orders || orders.length === 0) {
          setError('No active orders found for this Roll Number.');
        } else if (orders.length === 1) {
          openOrderTracking(orders[0], cleanRollNum);
        } else {
          setActiveOrders(orders);
        }
      }
    } catch (err) {
      const msg = err.message || err.response?.data?.message || 'Order not found. Please check your Order # and Roll #.';
      if (msg.includes('404') || msg.toLowerCase().includes('not found')) {
        setError('Order not found or Roll Number mismatch. Please check details.');
      } else if (msg.includes('403') || msg.toLowerCase().includes('denied')) {
        setError('Incorrect Roll Number for this Order Number.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDelete = async (order) => {
    const targetId = order.orderNumber || order._id;
    const cleanRoll = rollNumber.trim();
    setDeletingOrderId(order._id || order.orderNumber);
    try {
      // Verify live status before deleting
      const latestOrder = await trackOrderApi(order.orderNumber, cleanRoll);
      if (latestOrder && !['placed', 'accepted'].includes(latestOrder.status)) {
        setActiveOrders((prev) => prev.map((o) => (o._id === latestOrder._id ? latestOrder : o)));
        setConfirmingOrderId(null);
        toast.error(`Order #${order.orderNumber} is already ${latestOrder.status} and cannot be deleted.`);
        return;
      }

      await deleteOrderApi(targetId, cleanRoll);
      setActiveOrders((prev) => prev.filter((o) => (o._id || o.orderNumber) !== (order._id || order.orderNumber)));
      setConfirmingOrderId(null);
      toast.success(`Order #${order.orderNumber} deleted.`);
    } catch (err) {
      toast.error(err.message || 'Could not delete order.');
    } finally {
      setDeletingOrderId(null);
    }
  };

  return (
    <div className="track-order-card surface" role="region" aria-label="Track your order">
      <div className="track-order-header">
        <div className="track-order-icon" aria-hidden="true">
          📦
        </div>
        <div className="track-order-title-wrap">
          <h3 className="track-order-title">Track Your Order</h3>
          <p className="track-order-subtitle">Enter your Roll # to view active orders (Order # is optional)</p>
        </div>
      </div>

      <form className="track-order-form" onSubmit={handleSubmit} noValidate>
        <div className="track-order-inputs">
          <div className="track-order-field">
            <label htmlFor="track-roll-num" className="track-order-label">
              Roll #
            </label>
            <input
              id="track-roll-num"
              type="text"
              className="track-order-input"
              placeholder="e.g. 21CS045"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="track-order-field">
            <label htmlFor="track-order-num" className="track-order-label">
              Order # <span className="track-order-optional">(Optional)</span>
            </label>
            <input
              id="track-order-num"
              type="text"
              className="track-order-input"
              placeholder="e.g. C-8529"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        {error && (
          <div className="track-order-error" role="alert">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary track-order-btn"
          disabled={loading || !rollNumber.trim()}
        >
          {loading ? (
            <>
              <span className="track-order-spinner" aria-hidden="true" />
              <span>Checking Status...</span>
            </>
          ) : (
            <>
              <span>{orderNumber.trim() ? 'Track Order' : 'Find Active Orders'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </>
          )}
        </button>
      </form>

      {activeOrders.length > 0 && (
        <div className="track-active-list" aria-label="Active orders">
          <div className="track-active-heading">Active Orders ({activeOrders.length})</div>
          {activeOrders.map((o) => {
            const keyId = o._id || o.orderNumber;
            const count = o.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
            const canDelete = o.status === 'placed' || o.status === 'accepted';
            const isConfirming = confirmingOrderId === keyId;
            const isDeletingThis = deletingOrderId === keyId;

            return (
              <div key={keyId} className="track-active-row">
                <button
                  type="button"
                  className="track-active-item"
                  onClick={() => openOrderTracking(o, rollNumber.trim())}
                >
                  <div className="track-active-item-left">
                    <span className="track-active-num">#{o.orderNumber}</span>
                    <span className="track-active-meta">{count} item{count === 1 ? '' : 's'} • ₹{o.totalAmount}</span>
                  </div>
                  <span className={`track-active-status track-active-status--${o.status}`}>
                    {o.status.toUpperCase()} →
                  </span>
                </button>
                {canDelete && (
                  <div className="track-active-delete-wrap">
                    {!isConfirming ? (
                      <button
                        type="button"
                        className="track-active-delete-btn"
                        onClick={() => setConfirmingOrderId(keyId)}
                        aria-label={`Delete order ${o.orderNumber}`}
                      >
                        Delete
                      </button>
                    ) : (
                      <div className="track-active-confirm-group">
                        <button
                          type="button"
                          className="track-active-confirm-btn"
                          onClick={() => handleQuickDelete(o)}
                          disabled={isDeletingThis}
                        >
                          {isDeletingThis ? '...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          className="track-active-cancel-btn"
                          onClick={() => setConfirmingOrderId(null)}
                          disabled={isDeletingThis}
                        >
                          No
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
