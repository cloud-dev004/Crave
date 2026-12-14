/**
 * CRAVE — Food Detail Page
 * Rich two-column desktop / stacked mobile layout.
 * Accessible via /student/menu/:itemId or as standalone route.
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getMenuApi } from '../api/menu.api.js';
import './FoodDetail.css';

const CATEGORY_LABELS = {
  breakfast: '🌅 Breakfast',
  lunch:     '🍱 Lunch',
  snacks:    '🍿 Snacks',
  beverages: '🧃 Beverages',
};

export default function FoodDetail() {
  const { itemId } = useParams();
  const navigate   = useNavigate();
  const location   = useLocation();
  const { addItem, items: cartItems, updateQuantity } = useCart();
  const toast = useToast();

  // Item may be passed via navigation state (from menu page click)
  const [item, setItem]       = useState(location.state?.item || null);
  const [loading, setLoading] = useState(!item);
  const [error, setError]     = useState(null);
  const [imgError, setImgError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Cart entry for this item
  const cartEntry = cartItems.find((i) => i.item._id === (item?._id || itemId));
  const inCartQty = cartEntry?.quantity || 0;

  useEffect(() => {
    if (item) return; // already have it from state
    setLoading(true);
    getMenuApi()
      .then((all) => {
        const found = all.find((m) => m._id === itemId);
        if (found) setItem(found);
        else setError('Item not found.');
      })
      .catch((e) => setError(e.message || 'Failed to load item.'))
      .finally(() => setLoading(false));
  }, [itemId, item]);

  function handleAddToCart() {
    if (!item?.isAvailable) return;
    // Add the base item then update quantity
    for (let i = 0; i < quantity; i++) addItem(item);
    // If already had some, this will stack – reset to exact qty
    if (inCartQty > 0) {
      updateQuantity(item._id, inCartQty + quantity);
    }
    setJustAdded(true);
    toast.success(`${item.name} added to cart!`);
    setTimeout(() => setJustAdded(false), 2000);
  }

  function handleQtyChange(delta) {
    setQuantity((q) => Math.max(1, q + delta));
  }

  if (loading) {
    return (
      <div className="food-detail-page page-enter">
        <div className="food-detail-loading">
          <div className="skeleton food-detail-skeleton-img" />
          <div className="food-detail-skeleton-body">
            <div className="skeleton" style={{ height: 32, width: '60%' }} />
            <div className="skeleton" style={{ height: 20, width: '30%' }} />
            <div className="skeleton" style={{ height: 80 }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="food-detail-page page-enter">
        <button className="food-detail-back" onClick={() => navigate(-1)} aria-label="Go back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Back
        </button>
        <div style={{ padding: '48px 0', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem' }}>😕</div>
          <h2 style={{ marginTop: 16 }}>Item not found</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>{error || 'This item may no longer be available.'}</p>
          <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => navigate('/student/menu')}>
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="food-detail-page page-enter">
      {/* Back button */}
      <button className="food-detail-back" onClick={() => navigate(-1)} aria-label="Go back to menu">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
        Back
      </button>

      <div className="food-detail-body">
        {/* IMAGE PANEL */}
        <div className="food-detail-image-panel">
          <div className="food-detail-image-wrapper">
            {!imgError && item.imageUrl ? (
              <img
                src={item.imageUrl.replace('w=400', 'w=800')}
                alt={item.name}
                className="food-detail-image"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="food-detail-image food-detail-image--fallback" aria-hidden="true">
                {item.isVeg ? '🥗' : '🍗'}
              </div>
            )}
            {!item.isAvailable && (
              <div className="food-detail-image-sold-out" aria-label="Sold out">
                SOLD OUT
              </div>
            )}
            {/* Veg indicator */}
            <div className="food-detail-veg-pill" aria-label={item.isVeg ? 'Vegetarian' : 'Non-vegetarian'}>
              <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} aria-hidden="true" />
              {item.isVeg ? 'Veg' : 'Non-Veg'}
            </div>
          </div>
        </div>

        {/* INFO PANEL */}
        <div className="food-detail-info">
          {/* Header */}
          <div className="food-detail-header">
            <div>
              <h1 className="food-detail-name">{item.name}</h1>
              <div className="food-detail-badges">
                {item.category && (
                  <span className="badge" style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                )}
                {item.prepTime && (
                  <span className="badge" style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {item.prepTime} min
                  </span>
                )}
                <span className={`badge ${item.isAvailable ? 'badge-veg' : 'badge-sold-out'}`} style={{ textTransform: 'none' }}>
                  {item.isAvailable
                    ? <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>Available</>
                    : 'Sold Out'
                  }
                </span>
              </div>
            </div>
            <div className="food-detail-price" aria-label={`Price: ₹${item.price}`}>₹{item.price}</div>
          </div>

          {/* Description */}
          {item.description && (
            <p className="food-detail-description">{item.description}</p>
          )}

          {/* Details grid */}
          <div className="food-detail-grid">
            {item.category && (
              <div className="food-detail-grid-item">
                <span className="food-detail-grid-label">Category</span>
                <span className="food-detail-grid-value">{CATEGORY_LABELS[item.category] || item.category}</span>
              </div>
            )}
            {item.prepTime && (
              <div className="food-detail-grid-item">
                <span className="food-detail-grid-label">Prep Time</span>
                <span className="food-detail-grid-value">{item.prepTime} min</span>
              </div>
            )}
            <div className="food-detail-grid-item">
              <span className="food-detail-grid-label">Type</span>
              <span className={`food-detail-grid-value ${item.isVeg ? 'text-green' : 'text-red'}`}>
                {item.isVeg ? '🥬 Vegetarian' : '🍗 Non-Veg'}
              </span>
            </div>
            <div className="food-detail-grid-item">
              <span className="food-detail-grid-label">Availability</span>
              <span className={`food-detail-grid-value ${item.isAvailable ? 'text-green' : 'text-red'}`}>
                {item.isAvailable ? '✓ Available' : '✕ Sold Out'}
              </span>
            </div>
          </div>

          {/* Cart action */}
          {item.isAvailable ? (
            <div className="food-detail-action">
              <div className="food-detail-qty-row">
                <span className="food-detail-qty-label">Quantity</span>
                <div className="food-detail-qty">
                  <button
                    className="food-detail-qty-btn"
                    onClick={() => handleQtyChange(-1)}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </button>
                  <span className="food-detail-qty-count" aria-live="polite">{quantity}</span>
                  <button
                    className="food-detail-qty-btn food-detail-qty-btn--add"
                    onClick={() => handleQtyChange(1)}
                    aria-label="Increase quantity"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </button>
                </div>
                {inCartQty > 0 && (
                  <span className="food-detail-in-cart">{inCartQty} in cart</span>
                )}
              </div>

              <button
                className={`btn btn-primary food-detail-add-btn ${justAdded ? 'food-detail-add-btn--success' : ''}`}
                onClick={handleAddToCart}
                aria-label={`Add ${quantity} ${item.name} to cart — ₹${item.price * quantity}`}
              >
                {justAdded ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                    Added to Cart!
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                    Add to Cart · ₹{item.price * quantity}
                  </>
                )}
              </button>

              <button
                className="btn btn-secondary food-detail-cart-btn"
                onClick={() => navigate('/student/cart')}
              >
                View Cart {inCartQty > 0 && `(${inCartQty} item${inCartQty > 1 ? 's' : ''})`}
              </button>
            </div>
          ) : (
            <div className="food-detail-unavailable">
              <div className="food-detail-unavailable-icon">😔</div>
              <p>This item is currently unavailable.</p>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/menu')}>
                Browse other items
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile sticky bottom bar */}
      {item.isAvailable && (
        <div className="food-detail-sticky-bar hide-desktop" aria-label="Add to cart">
          <div className="food-detail-sticky-price">₹{item.price * quantity}</div>
          <button
            className={`btn btn-primary food-detail-sticky-add ${justAdded ? 'food-detail-add-btn--success' : ''}`}
            onClick={handleAddToCart}
            aria-label={`Add ${item.name} to cart`}
          >
            {justAdded ? '✓ Added!' : 'Add to Cart'}
          </button>
        </div>
      )}
    </div>
  );
}
