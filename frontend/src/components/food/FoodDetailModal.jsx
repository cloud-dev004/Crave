/**
 * CRAVE — Food Detail Modal
 * Opens when clicking a food card.
 */
import { useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import './FoodDetailModal.css';

export default function FoodDetailModal({ item, onClose }) {
  const { addItem, items, updateQuantity } = useCart();
  const [imgError, setImgError] = useState(false);

  const cartEntry = items.find((i) => i.item._id === item._id);
  const qty = cartEntry?.quantity || 0;

  function handleAdd() {
    if (!item.isAvailable) return;
    addItem(item);
  }

  // Close on overlay click
  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose();
  }

  const categoryLabels = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    snacks: 'Snacks',
    beverages: 'Beverages',
  };

  return (
    <div
      className="food-modal-overlay overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label={`Food details — ${item.name}`}
    >
      <div className="food-modal">
        {/* Close button */}
        <button className="food-modal-close btn-icon" onClick={onClose} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        {/* Image */}
        <div className="food-modal-image-wrapper">
          {!imgError && item.imageUrl ? (
            <img
              className="food-modal-image"
              src={item.imageUrl}
              alt={item.name}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="food-modal-image food-modal-image--fallback" aria-hidden="true">
              {item.isVeg ? '🥗' : '🍗'}
            </div>
          )}
          {!item.isAvailable && (
            <div className="food-modal-sold-out" aria-label="Sold out">Sold Out</div>
          )}
        </div>

        {/* Content */}
        <div className="food-modal-content">
          <div className="food-modal-top">
            <div>
              <h2 className="food-modal-name">{item.name}</h2>
              <div className="food-modal-badges">
                <span className={`badge ${item.isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
                  <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} aria-hidden="true" />
                  {item.isVeg ? 'Vegetarian' : 'Non-Veg'}
                </span>
                {item.category && (
                  <span className="badge" style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                    {categoryLabels[item.category] || item.category}
                  </span>
                )}
                {!item.isAvailable && (
                  <span className="badge badge-sold-out">Sold Out</span>
                )}
              </div>
            </div>
            <div className="food-modal-price">₹{item.price}</div>
          </div>

          {item.description && (
            <p className="food-modal-description">{item.description}</p>
          )}

          <div className="food-modal-meta">
            {item.prepTime && (
              <div className="food-modal-meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                <span>Ready in {item.prepTime} min</span>
              </div>
            )}
            <div className="food-modal-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {item.isAvailable
                  ? <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>
                  : <><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></>
                }
              </svg>
              <span style={{ color: item.isAvailable ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                {item.isAvailable ? 'Available now' : 'Not available'}
              </span>
            </div>
          </div>

          {/* Cart controls */}
          {item.isAvailable && (
            <div className="food-modal-action">
              {qty > 0 ? (
                <div className="food-modal-qty">
                  <button
                    className="food-modal-qty-btn"
                    onClick={() => updateQuantity(item._id, qty - 1)}
                    aria-label="Decrease quantity"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </button>
                  <span className="food-modal-qty-count" aria-live="polite">{qty} in cart</span>
                  <button
                    className="food-modal-qty-btn food-modal-qty-btn--add"
                    onClick={() => updateQuantity(item._id, qty + 1)}
                    aria-label="Increase quantity"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  </button>
                </div>
              ) : (
                <button
                  className="btn btn-primary w-full"
                  style={{ height: '48px' }}
                  onClick={handleAdd}
                  aria-label={`Add ${item.name} to cart`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Add to Cart · ₹{item.price}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
