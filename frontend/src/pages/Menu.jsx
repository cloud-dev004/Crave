/**
 * CRAVE — Menu Page
 * Full menu browsing with search, category and veg filters.
 */
import { useState, useEffect, useCallback } from 'react';
import { getMenuApi } from '../api/menu.api.js';
import FoodCard from '../components/food/FoodCard.jsx';
import LoadingSkeleton from '../components/ui/LoadingSkeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/States.jsx';
import FoodDetailModal from '../components/food/FoodDetailModal.jsx';
import './Menu.css';

const CATEGORIES = [
  { id: 'all',        label: 'All' },
  { id: 'breakfast',  label: '🌅 Breakfast' },
  { id: 'lunch',      label: '🍱 Lunch' },
  { id: 'snacks',     label: '🍿 Snacks' },
  { id: 'beverages',  label: '🧃 Beverages' },
];

const VEG_FILTERS = [
  { id: 'all',    label: 'All' },
  { id: 'veg',    label: '🥬 Veg' },
  { id: 'nonveg', label: '🍗 Non-Veg' },
];

export default function Menu() {
  const [menuItems, setMenuItems]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [search, setSearch]             = useState('');
  const [category, setCategory]         = useState('all');
  const [vegFilter, setVegFilter]       = useState('all');
  const [hideUnavail, setHideUnavail]   = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const loadMenu = useCallback(async (cat = category) => {
    setLoading(true);
    setError(null);
    try {
      const filters = {};
      if (cat !== 'all') filters.category = cat;
      const items = await getMenuApi(filters);
      setMenuItems(items);
    } catch (err) {
      setError(err.message || 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => { loadMenu(category); }, [category]);

  function handleCategoryChange(cat) {
    setCategory(cat);
    setSearch('');
  }

  // Client-side filtering (search + veg + availability)
  const filtered = menuItems.filter((item) => {
    const matchSearch = !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

    const matchVeg =
      vegFilter === 'all' ? true :
      vegFilter === 'veg' ? item.isVeg :
      !item.isVeg;

    const matchAvail = hideUnavail ? item.isAvailable : true;

    return matchSearch && matchVeg && matchAvail;
  });

  // Group by availability
  const available   = filtered.filter((i) => i.isAvailable);
  const unavailable = filtered.filter((i) => !i.isAvailable);

  return (
    <div className="menu-page page-enter">
      {/* Page title */}
      <div className="menu-header">
        <div>
          <h1 className="menu-title">Menu</h1>
          <p className="menu-subtitle">
            {loading ? 'Loading...' : `${filtered.length} item${filtered.length !== 1 ? 's' : ''} available`}
          </p>
        </div>
      </div>

      {/* Search bar */}
      <div className="menu-search-row">
        <div className="menu-search" role="search">
          <svg className="menu-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="search"
            className="menu-search-input"
            placeholder="Search food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search menu"
          />
          {search && (
            <button className="menu-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="menu-filters">
        {/* Category tabs */}
        <div className="menu-category-tabs scroll-x" role="tablist" aria-label="Menu categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`menu-category-tab ${category === cat.id ? 'menu-category-tab--active' : ''}`}
              onClick={() => handleCategoryChange(cat.id)}
              role="tab"
              aria-selected={category === cat.id}
              aria-label={`Category: ${cat.label}`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Right-side filters */}
        <div className="menu-filter-right scroll-x">
          {VEG_FILTERS.map((vf) => (
            <button
              key={vf.id}
              className={`menu-veg-filter ${vegFilter === vf.id ? 'menu-veg-filter--active' : ''}`}
              onClick={() => setVegFilter(vf.id)}
              aria-pressed={vegFilter === vf.id}
            >
              {vf.label}
            </button>
          ))}
          <button
            className={`menu-avail-toggle ${hideUnavail ? 'menu-avail-toggle--active' : ''}`}
            onClick={() => setHideUnavail((v) => !v)}
            aria-pressed={hideUnavail}
          >
            {hideUnavail ? '✓ Available only' : 'Available only'}
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSkeleton count={12} />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadMenu(category)} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No items found"
          description={search ? `No results for "${search}". Try a different term.` : 'No items match your current filters.'}
          action={
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => { setSearch(''); setVegFilter('all'); setHideUnavail(false); setCategory('all'); }}
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          {/* Available items */}
          {available.length > 0 && (
            <section aria-label="Available items">
              <div className="food-grid">
                {available.map((item) => (
                  <FoodCard
                    key={item._id}
                    item={item}
                    onClick={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Unavailable items */}
          {!hideUnavail && unavailable.length > 0 && (
            <section aria-label="Sold out items" style={{ marginTop: '24px' }}>
              <h2 className="menu-sold-out-label">Sold Out</h2>
              <div className="food-grid">
                {unavailable.map((item) => (
                  <FoodCard
                    key={item._id}
                    item={item}
                    onClick={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Food Detail Modal */}
      {selectedItem && (
        <FoodDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
