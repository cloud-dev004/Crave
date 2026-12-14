/**
 * CRAVE — Order Tracking Page
 * Live order status with timeline, polling, and demo advance button.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { trackOrderApi, getOrderApi, deleteOrderApi, mockAdvanceOrderStatus } from '../api/orders.api.js';
import { USE_MOCK_DATA } from '../api/mockData.js';
import { useToast } from '../context/ToastContext.jsx';
import './OrderTracking.css';

const STATUS_STEPS = [
  { key: 'placed',    label: 'Order Placed',  icon: '📋', desc: 'We received your order' },
  { key: 'accepted',  label: 'Accepted',      icon: '✅', desc: 'Kitchen accepted your order' },
  { key: 'preparing', label: 'Preparing',     icon: '👨‍🍳', desc: 'Your food is being prepared' },
  { key: 'ready',     label: 'Ready!',        icon: '🔔', desc: 'Your order is ready for pickup' },
  { key: 'completed', label: 'Completed',     icon: '🎉', desc: 'Order collected. Enjoy!' },
];

const CANCELLED_STEP = { key: 'cancelled', label: 'Cancelled', icon: '❌', desc: 'This order was cancelled' };

const POLL_INTERVAL = 5000; // ms

function getStepIndex(status) {
  return STATUS_STEPS.findIndex((s) => s.key === status);
}

export default function OrderTracking() {
  const { orderId } = useParams();
  const location    = useLocation();
  const navigate    = useNavigate();

  // Order may be pre-loaded from navigation state
  const initOrder = location.state?.order || null;
  const initNumber = location.state?.orderNumber || null;

  const [order, setOrder]         = useState(initOrder);
  const [orderNumber, setOrderNumber] = useState(initNumber || initOrder?.orderNumber || '');
  const [loading, setLoading]     = useState(!initOrder);
  const [error, setError]         = useState(null);
  const [prevStatus, setPrevStatus] = useState(initOrder?.status);
  const [statusChanged, setStatusChanged] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const pollerRef = useRef(null);
  const toast = useToast();

  const getRollNumber = useCallback(() => {
    return (
      location.state?.rollNumber ||
      location.state?.order?.customer?.rollNumber ||
      localStorage.getItem('crave_guest_roll') ||
      ''
    ).trim();
  }, [location.state]);

  const fetchLatestOrder = useCallback(async () => {
    if (!orderId) return null;
    const roll = getRollNumber();
    return roll ? trackOrderApi(orderId, roll) : getOrderApi(orderId);
  }, [orderId, getRollNumber]);

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      const data = await fetchLatestOrder();
      
      if (data) {
        setOrder((prev) => {
          if (prev && prev.status !== data.status) {
            setStatusChanged(true);
            setTimeout(() => setStatusChanged(false), 3000);
          }
          return data;
        });
        if (data.orderNumber) setOrderNumber(data.orderNumber);
      }
    } catch (e) {
      if (e.status === 403 || e.message?.includes('403') || e.message?.toLowerCase().includes('invalid roll number')) {
        clearInterval(pollerRef.current);
        setError('Access denied or invalid roll number.');
      } else if (e.status === 404 || e.message?.includes('404') || e.message?.toLowerCase().includes('not found')) {
        clearInterval(pollerRef.current);
        setError('Order not found.');
      }
      // Silent poll failures otherwise
    } finally {
      setLoading(false);
    }
  }, [orderId, fetchLatestOrder]);

  // Initial fetch + polling
  useEffect(() => {
    fetchOrder();
    // Poll every N seconds unless completed/cancelled
    pollerRef.current = setInterval(() => {
      setOrder((curr) => {
        if (curr?.status === 'completed' || curr?.status === 'cancelled') {
          clearInterval(pollerRef.current);
        }
        return curr;
      });
      fetchOrder();
    }, POLL_INTERVAL);
    return () => clearInterval(pollerRef.current);
  }, [fetchOrder]);

  // Mock admin advance
  function handleMockAdvance() {
    if (USE_MOCK_DATA && orderId) {
      mockAdvanceOrderStatus(orderId);
      fetchOrder();
    }
  }

  // Verify live status via polling fetch before soft-deleting
  async function handleDeleteOrder() {
    if (!order || isDeleting) return;
    setIsDeleting(true);
    try {
      const latestOrder = await fetchLatestOrder();
      if (latestOrder) {
        setOrder(latestOrder);
        if (!['placed', 'accepted'].includes(latestOrder.status)) {
          setConfirmDelete(false);
          toast.error('Order is already being prepared and can no longer be deleted.');
          return;
        }
      }

      const roll = getRollNumber();
      await deleteOrderApi(order.orderNumber || order._id, roll);
      clearInterval(pollerRef.current);
      toast.success('Order deleted successfully.');
      navigate('/student');
    } catch (err) {
      toast.error(err.message || 'Could not delete order.');
      setConfirmDelete(false);
      fetchOrder();
    } finally {
      setIsDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="tracking-page page-enter">
        <div className="tracking-loading">
          <div className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-lg)' }} />
          <div className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-lg)' }} />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="tracking-page page-enter">
        <div style={{ padding: '48px 0', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem' }}>🔍</div>
          <h2 style={{ marginTop: 16 }}>Order not found</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>We couldn't find this order.</p>
          <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => navigate('/student/orders')}>
            My Orders
          </button>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const isReady     = order.status === 'ready';
  const isCompleted = order.status === 'completed';
  const canDelete   = order.status === 'placed' || order.status === 'accepted';
  const currentStepIdx = isCancelled ? -1 : getStepIndex(order.status);
  const steps = isCancelled ? [...STATUS_STEPS.slice(0, 1), CANCELLED_STEP] : STATUS_STEPS;

  const createdTime = order.createdAt
    ? new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className="tracking-page page-enter">
      {/* Status changed animation overlay */}
      {statusChanged && (
        <div className="tracking-status-flash" aria-live="assertive" role="status">
          🔔 Status Updated!
        </div>
      )}

      {/* HEADER */}
      <div className={`tracking-header ${isReady ? 'tracking-header--ready' : ''} ${isCompleted ? 'tracking-header--done' : ''}`}>
        <div className="tracking-header-left">
          <div className="tracking-order-number" aria-label={`Order number ${orderNumber}`}>
            #{orderNumber || order._id?.slice(-6)}
          </div>
          <div className="tracking-meta">
            {createdTime && <span>Placed at {createdTime}</span>}
            {order.items?.length > 0 && (
              <span>{order.items.reduce((s, i) => s + i.quantity, 0)} item{order.items.reduce((s, i) => s + i.quantity, 0) > 1 ? 's' : ''}</span>
            )}
          </div>
        </div>
        <div className="tracking-status-badge-wrap">
          {!isCancelled && !isCompleted && (
            <span className="tracking-live-badge">
              LIVE
            </span>
          )}
          <span className={`tracking-status-badge tracking-status-badge--${order.status}`} aria-label={`Status: ${order.status}`}>
            {order.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="tracking-body">
        {/* TIMELINE */}
        <div className="tracking-timeline-card surface">
          <h2 className="tracking-section-title">Order Progress</h2>
          <div className="tracking-timeline" role="list" aria-label="Order status timeline">
            {steps.map((step, idx) => {
              const isDone    = isCancelled ? step.key === 'placed' : idx < currentStepIdx;
              const isActive  = isCancelled ? step.key === 'cancelled' : idx === currentStepIdx;
              const isFuture  = !isDone && !isActive;

              return (
                <div
                  key={step.key}
                  className={`tracking-step ${isDone ? 'tracking-step--done' : ''} ${isActive ? 'tracking-step--active' : ''} ${isFuture ? 'tracking-step--future' : ''} ${step.key === 'cancelled' ? 'tracking-step--cancelled' : ''}`}
                  role="listitem"
                  aria-current={isActive ? 'step' : undefined}
                >
                  {/* Connector line */}
                  {idx < steps.length - 1 && (
                    <div className={`tracking-connector ${isDone ? 'tracking-connector--done' : ''}`} aria-hidden="true" />
                  )}

                  {/* Icon */}
                  <div className="tracking-step-icon" aria-hidden="true">
                    {isDone ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    ) : isActive ? (
                      <span>{step.icon}</span>
                    ) : (
                      <span className="tracking-step-num">{idx + 1}</span>
                    )}
                  </div>

                  {/* Text */}
                  <div className="tracking-step-text">
                    <div className="tracking-step-label">{step.label}</div>
                    {isActive && <div className="tracking-step-desc">{step.desc}</div>}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Estimate */}
          {order.status === 'preparing' && order.estimatedMinutes && (
            <div className="tracking-estimate">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Estimated ready in {order.estimatedMinutes} min
            </div>
          )}

          {/* READY CTA */}
          {isReady && (
            <div className="tracking-ready-cta">
              <div className="tracking-ready-pulse" aria-hidden="true" />
              <p className="tracking-ready-text">Your order is READY! 🔔</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate(`/student/orders/${orderId}/pickup`, { state: { order, orderNumber } })}
              >
                View Pickup Pass →
              </button>
            </div>
          )}

          {/* DELETE ORDER (only before preparing) */}
          {canDelete && (
            <div className="tracking-delete-box">
              {!confirmDelete ? (
                <button
                  type="button"
                  className="tracking-delete-btn"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete Order
                </button>
              ) : (
                <div className="tracking-delete-confirm">
                  <span className="tracking-delete-prompt">
                    Cancel &amp; remove order #{orderNumber || order._id?.slice(-6)}?
                  </span>
                  <div className="tracking-delete-actions">
                    <button
                      type="button"
                      className="tracking-delete-cancel-btn"
                      onClick={() => setConfirmDelete(false)}
                      disabled={isDeleting}
                    >
                      Keep Order
                    </button>
                    <button
                      type="button"
                      className="tracking-delete-confirm-btn"
                      onClick={handleDeleteOrder}
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Verifying...' : 'Confirm Delete'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ORDER ITEMS */}
        <div className="tracking-items-card surface">
          <h2 className="tracking-section-title">Items Ordered</h2>
          <div className="tracking-items">
            {order.items?.map((it, idx) => (
              <div key={idx} className="tracking-item">
                <div className="tracking-item-name">
                  <span className={`veg-dot ${it.isVeg ? 'veg' : 'nonveg'}`} aria-hidden="true" />
                  {it.name}
                  <span className="tracking-item-qty">× {it.quantity}</span>
                </div>
                <span className="tracking-item-price">₹{it.price * it.quantity}</span>
              </div>
            ))}
            {order.totalAmount > 0 && (
              <div className="tracking-items-total">
                <span>Total</span>
                <span>₹{order.totalAmount}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
