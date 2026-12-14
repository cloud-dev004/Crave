/**
 * CRAVE — FoodCard Component
 * Displays a menu item with image, price, prep time, veg indicator, and add-to-cart.
 */
import { useState } from 'react';
import { useCart } from '../../context/CartContext.jsx';
import './FoodCard.css';

export default function FoodCard({ item, onClick }) {
  const { addItem, items, updateQuantity, setIsOpen } = useCart();
  const [imgError, setImgError] = useState(false);

  const cartEntry = items.find((i) => i.item._id === item._id);
  const qty = cartEntry?.quantity || 0;

  function handleAdd(e) {
    e.stopPropagation();
    if (!item.isAvailable) return;
    addItem(item);
  }

  function handleIncrease(e) {
    e.stopPropagation();
    updateQuantity(item._id, qty + 1);
  }

  function handleDecrease(e) {
    e.stopPropagation();
    updateQuantity(item._id, qty - 1);
  }

  const fallbackBg = item.isVeg
    ? 'linear-gradient(135deg, #1a2e1a 0%, #0d1a0d 100%)'
    : 'linear-gradient(135deg, #2e1a0d 0%, #1a0d00 100%)';

  return (
    <article
      className={`food-card ${!item.isAvailable ? 'food-card--unavailable' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`${item.name} — ₹${item.price}${!item.isAvailable ? ' — Sold Out' : ''}`}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
    >
      {/* Image */}
      <div className="food-card-image-wrapper">
        {!imgError && item.imageUrl ? (
          <img
            className="food-card-image"
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="food-card-image food-card-image--fallback"
            style={{ background: fallbackBg }}
            aria-hidden="true"
          >
            <span>{item.isVeg ? '🥗' : '🍗'}</span>
          </div>
        )}

        {/* Veg dot overlay */}
        <div className="food-card-veg-badge" aria-hidden="true">
          <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
        </div>

        {/* Sold Out overlay */}
        {!item.isAvailable && (
          <div className="food-card-sold-out-overlay" aria-hidden="true">
            <span>Sold Out</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="food-card-body">
        <div className="food-card-name">{item.name}</div>

        <div className="food-card-meta">
          <span className="food-card-price">₹{item.price}</span>
          {item.prepTime && (
            <span className="food-card-prep">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {item.prepTime} min
            </span>
          )}
        </div>

        {/* Add/quantity controls */}
        <div className="food-card-action" onClick={(e) => e.stopPropagation()}>
          {qty === 0 ? (
            <button
              className={`food-card-add-btn ${!item.isAvailable ? 'food-card-add-btn--disabled' : ''}`}
              onClick={handleAdd}
              disabled={!item.isAvailable}
              aria-label={`Add ${item.name} to cart`}
            >
              {item.isAvailable ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Add
                </>
              ) : (
                'Sold Out'
              )}
            </button>
          ) : (
            <div className="food-card-qty-row">
              <div className="food-card-qty">
                <button
                  className="food-card-qty-btn"
                  onClick={handleDecrease}
                  aria-label="Decrease quantity"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
                <span className="food-card-qty-count" aria-live="polite">{qty}</span>
                <button
                  className="food-card-qty-btn food-card-qty-btn--add"
                  onClick={handleIncrease}
                  aria-label="Increase quantity"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              </div>
              <button
                type="button"
                className="food-card-cart-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(true);
                }}
                aria-label="Go to cart"
                title="View Cart"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
