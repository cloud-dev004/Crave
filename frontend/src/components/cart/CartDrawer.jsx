/**
 * CRAVE — Cart Drawer
 * Right-side drawer on desktop, bottom sheet on mobile.
 */
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { placeOrderApi } from '../../api/orders.api.js';
import { useState } from 'react';
import './CartDrawer.css';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, clearCart, totalItems, totalPrice } = useCart();
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState(null);
  
  const [customerName, setCustomerName] = useState('');
  const [rollNumber, setRollNumber] = useState(() => localStorage.getItem('crave_guest_roll') || '');

  async function handlePlaceOrder() {
    if (items.length === 0) return;
    if (!customerName.trim() || !rollNumber.trim()) {
      setOrderError('Customer name and roll number are required for guest checkout');
      return;
    }
    setPlacing(true);
    setOrderError(null);
    try {
      const orderItems = items.map((i) => ({ menuItemId: i.item._id, quantity: i.quantity }));
      const customer = { name: customerName.trim(), rollNumber: rollNumber.trim() };
      
      const result = await placeOrderApi(orderItems, customer);
      localStorage.setItem('crave_guest_roll', customer.rollNumber);
      
      clearCart();
      setIsOpen(false);
      navigate(`/student/orders/${result.orderNumber}`, { state: { orderNumber: result.orderNumber, rollNumber: customer.rollNumber } });
    } catch (err) {
      setOrderError(err.message || 'Failed to place order. Try again.');
    } finally {
      setPlacing(false);
    }
  }

  function handleClose() {
    setIsOpen(false);
    setOrderError(null);
  }

  if (!isOpen) return null;

  return (
    <>
      <div className="overlay" onClick={handleClose} aria-hidden="true" />
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">
        {/* Header */}
        <div className="cart-drawer-header">
          <h2 className="cart-drawer-title">
            Your Cart
            {totalItems > 0 && <span className="cart-drawer-count">{totalItems}</span>}
          </h2>
          <div className="cart-drawer-header-actions">
            {items.length > 0 && (
              <button className="cart-clear-btn" onClick={clearCart} aria-label="Clear cart">
                Clear All
              </button>
            )}
            <button className="cart-close-btn btn-icon" onClick={handleClose} aria-label="Close cart">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Cart items */}
            <div className="cart-items">
              {items.length === 0 ? (
                <div className="cart-empty">
                  <span className="cart-empty-icon">🛒</span>
                  <p>Your cart is empty</p>
                  <span>Browse the menu and add some delicious food!</span>
                </div>
              ) : (
                items.map(({ item, quantity }) => (
                  <div className="cart-item" key={item._id}>
                    <div className="cart-item-info">
                      <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} aria-hidden="true" />
                      <div>
                        <div className="cart-item-name">{item.name}</div>
                        <div className="cart-item-price">₹{item.price}</div>
                      </div>
                    </div>
                    <div className="cart-item-controls">
                      <button
                        className="cart-item-qty-btn"
                        onClick={() => updateQuantity(item._id, quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      </button>
                      <span className="cart-item-qty-count" aria-live="polite">{quantity}</span>
                      <button
                        className="cart-item-qty-btn cart-item-qty-btn--add"
                        onClick={() => updateQuantity(item._id, quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      </button>
                      <button
                        className="cart-item-remove"
                        onClick={() => removeItem(item._id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Summary + checkout */}
            {items.length > 0 && (
              <div className="cart-footer">
                <div className="cart-summary">
                  <div className="cart-summary-row">
                    <span>Subtotal</span>
                    <span>₹{totalPrice}</span>
                  </div>
                  <div className="cart-summary-row">
                    <span>Convenience Fee</span>
                    <span className="text-green">₹0</span>
                  </div>
                  <div className="cart-summary-total">
                    <span>Total</span>
                    <span>₹{totalPrice}</span>
                  </div>
                </div>

                <div className="cart-drawer-customer" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  <input
                    type="text"
                    placeholder="Customer Name"
                    className="form-input"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (orderError) setOrderError(null);
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Roll Number"
                    className="form-input"
                    value={rollNumber}
                    onChange={(e) => {
                      setRollNumber(e.target.value);
                      if (orderError) setOrderError(null);
                    }}
                  />
                </div>

                {orderError && (
                  <div className="cart-error" role="alert" style={{ marginBottom: '16px', color: 'var(--danger)' }}>
                    {orderError}
                  </div>
                )}

                <button
                  className="btn btn-primary w-full"
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  aria-label="Place order"
                >
                  {placing ? (
                    <>
                      <span className="cart-spinner" aria-hidden="true" />
                      Placing Order...
                    </>
                  ) : (
                    `Place Order · ₹${totalPrice}`
                  )}
                </button>
                <p className="cart-payment-note">Payment will be collected at pickup</p>
              </div>
            )}
      </aside>
    </>
  );
}
