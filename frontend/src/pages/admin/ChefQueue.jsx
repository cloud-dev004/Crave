import { useState, useEffect, useCallback } from 'react';
import { getAllOrdersApi, updateOrderStatusApi } from '../../api/orders.api.js';
import { useToast } from '../../context/ToastContext.jsx';
import './ChefQueue.css';

const POLL_INTERVAL = 5000;

export default function ChefQueue() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const toast = useToast();

  const loadOrders = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await getAllOrdersApi();
      setOrders(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      if (!silent) {
        setError(err.message || 'Unable to load kitchen queue.');
        toast.error('Failed to load kitchen queue.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadOrders(false);
    const timer = setInterval(() => loadOrders(true), POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const updated = await updateOrderStatusApi(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: updated.status } : o))
      );
      toast.success(
        nextStatus === 'preparing'
          ? 'Order moved to Preparing.'
          : 'Order marked as Ready for pickup!'
      );
    } catch (err) {
      toast.error(err.message || 'Could not update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  // FIFO: oldest accepted/preparing orders first
  const acceptedOrders = orders
    .filter((o) => o.status === 'accepted')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const preparingOrders = orders
    .filter((o) => o.status === 'preparing')
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const formatTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderOrderCard = (order, actionLabel, nextStatus, variant) => {
    const customerName = order.customer?.name || order.student?.name || 'Guest';
    const rollNo = order.customer?.rollNumber || order.student?.rollNumber || '';
    const isUpdating = updatingId === order._id;

    return (
      <article key={order._id} className={`chef-card chef-card--${variant}`}>
        <div className="chef-card-header">
          <div>
            <div className="chef-order-num">#{order.orderNumber || order._id?.slice(-6)}</div>
            <div className="chef-customer">
              {customerName}
              {rollNo ? ` • ${rollNo}` : ''}
            </div>
          </div>
          <div className="chef-card-meta">
            <span className={`chef-badge chef-badge--${variant}`}>
              {order.status.toUpperCase()}
            </span>
            {order.createdAt && (
              <span className="chef-time">{formatTime(order.createdAt)}</span>
            )}
          </div>
        </div>

        <ul className="chef-items-list">
          {order.items?.map((item, idx) => (
            <li key={idx} className="chef-item-row">
              <span className="chef-item-name">{item.name}</span>
              <span className="chef-item-qty">× {item.quantity}</span>
            </li>
          ))}
        </ul>

        <div className="chef-card-footer">
          <button
            type="button"
            className={`chef-action-btn chef-action-btn--${variant}`}
            onClick={() => handleStatusChange(order._id, nextStatus)}
            disabled={isUpdating}
          >
            {isUpdating ? 'Updating...' : actionLabel}
          </button>
        </div>
      </article>
    );
  };

  if (loading) {
    return (
      <div className="chef-page page-enter">
        <div className="chef-header">
          <h2 className="chef-title">Chef Kitchen Queue</h2>
        </div>
        <div className="chef-columns">
          <div className="skeleton" style={{ height: 220, borderRadius: 'var(--radius-lg)' }} />
          <div className="skeleton" style={{ height: 220, borderRadius: 'var(--radius-lg)' }} />
        </div>
      </div>
    );
  }

  return (
    <div className="chef-page page-enter">
      <header className="chef-header">
        <div>
          <h2 className="chef-title">Chef Kitchen Queue</h2>
          <p className="chef-subtitle">
            Accepted orders waiting to be cooked and orders currently in preparation.
          </p>
        </div>
        <button
          type="button"
          className="chef-refresh-btn"
          onClick={() => loadOrders(false)}
        >
          ↻ Refresh
        </button>
      </header>

      {error && (
        <div className="chef-error" role="alert">
          <span>{error}</span>
          <button type="button" className="chef-refresh-btn" onClick={() => loadOrders(false)}>
            Retry
          </button>
        </div>
      )}

      <div className="chef-columns">
        {/* Accepted / Upcoming */}
        <section className="chef-column" aria-label="Upcoming Accepted Orders">
          <div className="chef-column-header">
            <h3 className="chef-column-title">Up Next (Accepted)</h3>
            <span className="chef-count-pill">{acceptedOrders.length}</span>
          </div>

          {acceptedOrders.length === 0 ? (
            <div className="chef-empty surface">
              <div className="chef-empty-icon" aria-hidden="true">🍳</div>
              <p>No accepted orders waiting right now.</p>
            </div>
          ) : (
            <div className="chef-card-list">
              {acceptedOrders.map((order) =>
                renderOrderCard(order, 'Start Preparing', 'preparing', 'accepted')
              )}
            </div>
          )}
        </section>

        {/* Preparing / In Progress */}
        <section className="chef-column" aria-label="Orders Currently Preparing">
          <div className="chef-column-header">
            <h3 className="chef-column-title">In Progress (Preparing)</h3>
            <span className="chef-count-pill chef-count-pill--preparing">{preparingOrders.length}</span>
          </div>

          {preparingOrders.length === 0 ? (
            <div className="chef-empty surface">
              <div className="chef-empty-icon" aria-hidden="true">⏱️</div>
              <p>No orders currently being prepared.</p>
            </div>
          ) : (
            <div className="chef-card-list">
              {preparingOrders.map((order) =>
                renderOrderCard(order, 'Mark Ready', 'ready', 'preparing')
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
