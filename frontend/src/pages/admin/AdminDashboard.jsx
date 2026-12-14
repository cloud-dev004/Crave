import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardStatCard from '../../components/admin/DashboardStatCard.jsx';
import { getMenuApi, getCanteenStatusApi } from '../../api/menu.api.js';
import { getAllOrdersApi, updateOrderStatusApi } from '../../api/orders.api.js';
import { useToast } from '../../context/ToastContext.jsx';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayOrders: 0,
    activeOrders: 0,
    preparing: 0,
    ready: 0,
  });
  const [canteenStatus, setCanteenStatus] = useState(null);
  const [menuAvail, setMenuAvail] = useState({ available: 0, soldOut: 0, categories: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [error, setError] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  
  const { showToast } = useToast();

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [menuData, ordersData, statusData] = await Promise.all([
          getMenuApi(),
          getAllOrdersApi(),
          getCanteenStatusApi()
        ]);
        
        // Menu stats
        const available = menuData.filter(i => i.isAvailable).length;
        const soldOut = menuData.length - available;
        const categories = new Set(menuData.map(i => i.category)).size;
        setMenuAvail({ available, soldOut, categories });

        // Orders stats
        const todayOrders = ordersData.length;
        const activeOrders = ordersData.filter(o => !['completed', 'cancelled'].includes(o.status)).length;
        const preparing = ordersData.filter(o => o.status === 'preparing').length;
        const ready = ordersData.filter(o => o.status === 'ready').length;
        
        setStats({ todayOrders, activeOrders, preparing, ready });
        setRecentOrders(ordersData.slice(0, 5));
        setCanteenStatus(statusData);
      } catch (err) {
        console.error(err);
        setError('Unable to load today\'s operations.');
        showToast('Failed to load dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    }
    
    loadDashboard();
  }, [showToast]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const updatedOrder = await updateOrderStatusApi(orderId, newStatus);
      // Update local state without full reload
      setRecentOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: updatedOrder.status } : o));
      showToast(`Order status updated to ${newStatus.toUpperCase()}`, 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Could not update order status. Please try again.', 'error');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getActionControl = (order) => {
    const isUpdating = updatingOrderId === order._id;
    let label = '';
    let nextStatus = '';
    
    switch (order.status) {
      case 'placed':
        label = 'Accept Order';
        nextStatus = 'accepted';
        break;
      case 'accepted':
        label = 'Start Preparing';
        nextStatus = 'preparing';
        break;
      case 'preparing':
        label = 'Mark Ready';
        nextStatus = 'ready';
        break;
      case 'ready':
        label = 'Complete Order';
        nextStatus = 'completed';
        break;
      default:
        return null; // completed or cancelled
    }

    return (
      <button 
        className="btn btn-secondary btn-sm" 
        style={{ marginTop: '8px' }}
        disabled={isUpdating}
        onClick={() => handleStatusUpdate(order._id, nextStatus)}
      >
        {isUpdating ? 'Updating...' : label}
      </button>
    );
  };

  return (
    <div className="admin-dashboard page-enter">
      <header className="mb-6">
        <h2 className="text-primary font-bold">Good morning, Admin</h2>
        <p className="text-secondary mt-2">Canteen operations at a glance.</p>
      </header>

      {error ? (
        <div className="surface p-4 text-center">
          <p className="text-red mb-4">{error}</p>
          <button className="btn btn-secondary" onClick={() => window.location.reload()}>Retry</button>
        </div>
      ) : (
        <>
          <section className="dashboard-grid mb-6">
            <DashboardStatCard title="Today's Orders" value={stats.todayOrders} loading={loading} />
            <DashboardStatCard title="Active Orders" value={stats.activeOrders} loading={loading} />
            <DashboardStatCard title="Preparing" value={stats.preparing} loading={loading} />
            <DashboardStatCard title="Ready for Pickup" value={stats.ready} loading={loading} />
          </section>

          <div className="dashboard-columns">
            <div className="dashboard-main-col">
              <section className="surface p-6 mb-6">
                <h3 className="text-base mb-4 font-semibold text-primary border-b border-hover pb-2">Canteen Operations</h3>
                {loading ? (
                  <div className="flex-col gap-4">
                    <div className="skeleton" style={{ height: 24, width: '100%' }} />
                    <div className="skeleton" style={{ height: 24, width: '100%' }} />
                  </div>
                ) : (
                  <div className="ops-list">
                    <div className="ops-item">
                      <span className="text-secondary">Kitchen</span>
                      <span className="font-medium status-normal">{canteenStatus?.kitchen?.toUpperCase() || 'NORMAL'}</span>
                    </div>
                    <div className="ops-item">
                      <span className="text-secondary">Queue</span>
                      <span className="font-medium status-medium">{canteenStatus?.queue?.toUpperCase() || 'MEDIUM'}</span>
                    </div>
                    <div className="ops-item">
                      <span className="text-secondary">Menu</span>
                      <span className="font-medium text-primary">{menuAvail.available}/{menuAvail.available + menuAvail.soldOut} Available</span>
                    </div>
                  </div>
                )}
              </section>

              <section className="surface p-6 mb-6">
                <div className="flex items-center justify-between mb-4 border-b border-hover pb-2">
                  <h3 className="text-base font-semibold text-primary">Recent Orders</h3>
                  <Link to="/admin/chef" className="text-sm text-accent hover:text-accent-hover font-medium">
                    Chef Queue &rarr;
                  </Link>
                </div>
                {loading ? (
                  <div className="flex-col gap-4">
                    <div className="skeleton" style={{ height: 40, width: '100%' }} />
                    <div className="skeleton" style={{ height: 40, width: '100%' }} />
                  </div>
                ) : recentOrders.length > 0 ? (
                  <div className="recent-orders-list">
                    {recentOrders.map(order => {
                      const customerName = order.customer?.name || order.student?.name || 'Guest';
                      return (
                      <div key={order._id} className="recent-order-item">
                        <div className="recent-order-id">
                          {order.orderNumber}
                          <span className="text-xs text-secondary block mt-1">{customerName}</span>
                        </div>
                        <div className="recent-order-desc truncate">
                          {order.items.map(i => `${i.name} ×${i.quantity}`).join(', ')}
                        </div>
                        <div className="recent-order-status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                          <span className={`badge ${
                            order.status === 'ready' || order.status === 'completed' ? 'badge-veg' : 
                            order.status === 'preparing' || order.status === 'accepted' ? 'badge-nonveg' : 
                            order.status === 'cancelled' ? 'badge-red' : ''
                          }`}>
                            {order.status.toUpperCase()}
                          </span>
                          {getActionControl(order)}
                        </div>
                      </div>
                    )})}
                  </div>
                ) : (
                  <p className="text-muted text-center py-4">No recent orders found.</p>
                )}
              </section>
            </div>

            <div className="dashboard-side-col">
              <section className="surface p-6 mb-6">
                <h3 className="text-base mb-4 font-semibold text-primary border-b border-hover pb-2">Menu Availability</h3>
                {loading ? (
                  <div className="flex-col gap-4">
                    <div className="skeleton" style={{ height: 20, width: '80%' }} />
                    <div className="skeleton" style={{ height: 20, width: '60%' }} />
                  </div>
                ) : (
                  <div className="flex-col gap-4 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-secondary font-medium">Available</span>
                      <span className="font-bold status-pill status-pill--green">{menuAvail.available}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-secondary font-medium">Sold Out</span>
                      <span className="font-bold status-pill status-pill--red">{menuAvail.soldOut}</span>
                    </div>
                  </div>
                )}
                <Link to="/admin/menu" className="btn btn-secondary w-full">Manage Menu</Link>
              </section>

              <section className="card p-6 border-accent text-center">
                <div className="mb-4">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto' }}>
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold mb-2 text-primary">Need to add food?</h3>
                <p className="text-sm text-secondary mb-4">Keep your catalog up to date with new offerings.</p>
                <Link to="/admin/menu?action=add" className="btn btn-primary w-full">+ Add Menu Item</Link>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
