/**
 * CRAVE — Student Dashboard (Home)
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getMenuApi, getCanteenStatusApi } from '../api/menu.api.js';
import FoodCard from '../components/food/FoodCard.jsx';
import TrackOrderCard from '../components/orders/TrackOrderCard.jsx';
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/States.jsx';
import './StudentDashboard.css';

const QUICK_FILTERS = [
  { id: 'popular',   label: '🔥 Popular',     filter: {} },
  { id: 'cheap',     label: '⚡ Under ₹50',   filter: { maxPrice: 50 } },
  { id: 'quick',     label: '⏱ Quick',        filter: { maxPrepTime: 6 } },
  { id: 'veg',       label: '🥬 Veg Only',    filter: { isVeg: true } },
  { id: 'nonveg',    label: '🍗 Non-Veg',     filter: { isVeg: false } },
];

function CanteenStatusCard({ status }) {
  if (!status) {
    return (
      <div className="canteen-status-card">
        <div className="skeleton" style={{ height: '100%', borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  const badgeClass = {
    Low: 'status-pill--green',
    Normal: 'status-pill--green',
    Fast: 'status-pill--green',
    Medium: 'status-pill--amber',
    Delayed: 'status-pill--amber',
    High: 'status-pill--red',
    Busy: 'status-pill--red',
  };

  return (
    <div className="canteen-status-card" role="region" aria-label="Live canteen status">
      <div className="canteen-status-header">
        <div className="canteen-status-live">
          <span className="canteen-status-live-label">LIVE</span>
        </div>
        <span className="canteen-status-title">Canteen Status</span>
      </div>

      <div className="canteen-status-grid">
        <div className="canteen-status-item">
          <span className="canteen-status-item-label">Queue</span>
          <div className="canteen-status-item-value">
            <span className={`status-pill ${badgeClass[status.queue] || 'status-pill--amber'}`}>{status.queue}</span>
          </div>
        </div>

        <div className="canteen-status-divider" aria-hidden="true" />

        <div className="canteen-status-item">
          <span className="canteen-status-item-label">Kitchen</span>
          <div className="canteen-status-item-value">
            <span className={`status-pill ${badgeClass[status.kitchen] || 'status-pill--amber'}`}>{status.kitchen}</span>
          </div>
        </div>

        <div className="canteen-status-divider" aria-hidden="true" />

        <div className="canteen-status-item">
          <span className="canteen-status-item-label">Pickup</span>
          <div className="canteen-status-item-value">
            <span className={`status-pill ${badgeClass[status.pickup] || 'status-pill--green'}`}>{status.pickup}</span>
          </div>
        </div>

        <div className="canteen-status-divider" aria-hidden="true" />

        <div className="canteen-status-item">
          <span className="canteen-status-item-label">Est. Ready</span>
          <div className="canteen-status-item-value canteen-status-item-value--time">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>{status.estimatedMinutes} min</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [status, setStatus]       = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [search, setSearch]       = useState('');
  const [activeFilter, setActiveFilter] = useState('popular');

  const firstName = user?.name?.split(' ')[0] || 'Guest';
  const greeting  = getGreeting();

  async function loadData(filterKey = activeFilter) {
    setLoading(true);
    setError(null);
    try {
      const filterDef = QUICK_FILTERS.find((f) => f.id === filterKey);
      const [statusData, items] = await Promise.all([
        getCanteenStatusApi(),
        getMenuApi({ available: true, ...filterDef?.filter }),
      ]);
      setStatus(statusData);
      setMenuItems(items);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  function handleFilterChange(filterId) {
    setActiveFilter(filterId);
    setSearch('');
    loadData(filterId);
  }

  const filteredItems = menuItems.filter((item) =>
    search
      ? item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  // Show only first 8 on dashboard
  const displayItems = filteredItems.slice(0, 8);

  return (
    <div className="dashboard page-enter">
      {/* Greeting section */}
      <section className="dashboard-greeting" aria-label="Greeting">
        <div className="dashboard-greeting-text">
          <h1 className="dashboard-greeting-title">
            {greeting}, {firstName} 👋
          </h1>
          <p className="dashboard-greeting-sub">What are you craving today?</p>
        </div>
      </section>

      {/* Search */}
      <div className="dashboard-search-wrapper">
        <div className="dashboard-search" role="search">
          <svg className="dashboard-search-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="search"
            className="dashboard-search-input"
            placeholder="Search for your favourite food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search food"
          />
          {search && (
            <button className="dashboard-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>
      </div>

      {/* Canteen Status */}
      <CanteenStatusCard status={status} />

      {/* Track Order */}
      <TrackOrderCard />

      {/* Quick Filters */}
      <div className="dashboard-filters scroll-x" role="group" aria-label="Quick filters">
        {QUICK_FILTERS.map((f) => (
          <button
            key={f.id}
            className={`dashboard-filter-chip ${activeFilter === f.id ? 'dashboard-filter-chip--active' : ''}`}
            onClick={() => handleFilterChange(f.id)}
            aria-pressed={activeFilter === f.id}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Today's Picks */}
      <section className="dashboard-picks" aria-label="Today's picks">
        <div className="dashboard-section-header">
          <h2 className="dashboard-section-title">
            {search ? `Results for "${search}"` : "Today's Picks"}
          </h2>
          <button
            className="dashboard-view-all"
            onClick={() => navigate('/student/menu')}
            aria-label="View full menu"
          >
            View All
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>

        {loading ? (
          <LoadingSkeleton count={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadData()} />
        ) : displayItems.length === 0 ? (
          <EmptyState
            icon="🔍"
            title={search ? 'No results found' : 'No items available'}
            description={search ? `Try a different search term.` : 'Check back later for today\'s menu.'}
            action={search && (
              <button className="btn btn-secondary btn-sm" onClick={() => setSearch('')}>
                Clear search
              </button>
            )}
          />
        ) : (
          <div className="food-grid">
            {displayItems.map((item) => (
              <FoodCard
                key={item._id}
                item={item}
                onClick={() => navigate('/student/menu')}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
