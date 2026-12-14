/**
 * CRAVE — Mobile Cart Bar
 * Floating bar at the bottom on mobile when cart has items.
 */
import { useCart } from '../../context/CartContext.jsx';
import './MobileCartBar.css';

export default function MobileCartBar() {
  const { totalItems, totalPrice, setIsOpen } = useCart();

  if (totalItems === 0) return null;

  return (
    <div className="mobile-cart-bar hide-desktop" role="complementary" aria-label="Cart summary">
      <button
        className="mobile-cart-bar-btn"
        onClick={() => setIsOpen(true)}
        aria-label={`View cart — ${totalItems} items, ₹${totalPrice}`}
      >
        <div className="mobile-cart-bar-info">
          <span className="mobile-cart-bar-count">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
          <span className="mobile-cart-bar-dot" aria-hidden="true">·</span>
          <span className="mobile-cart-bar-price">₹{totalPrice}</span>
        </div>
        <div className="mobile-cart-bar-action">
          View Cart
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </button>
    </div>
  );
}
