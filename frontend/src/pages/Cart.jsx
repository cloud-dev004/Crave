/**
 * CRAVE — Cart / Checkout Page
 * Full-page cart with order summary and placement.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { placeOrderApi } from '../api/orders.api.js';
import { EmptyState } from '../components/ui/States.jsx';
import './Cart.css';

const PICKUP_SLOTS = ['12:30 PM', '12:45 PM', '1:00 PM', '1:15 PM', '1:30 PM', '1:45 PM', '2:00 PM'];

const PAYMENT_METHODS = [
  { id: 'upi',   label: 'UPI',   icon: '📱', desc: 'Pay via Google Pay, PhonePe, Paytm' },
  { id: 'cash',  label: 'Cash',  icon: '💵', desc: 'Pay at the counter on pickup' },
  { id: 'mock',  label: 'Mock Payment', icon: '🧪', desc: 'Demo mode — no real transaction' },
];

export default function Cart() {
  const navigate  = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, totalItems, totalPrice } = useCart();
  const toast = useToast();

  const [pickupSlot, setPickupSlot]     = useState(PICKUP_SLOTS[1]);
  const [payMethod, setPayMethod]       = useState('mock');
  const [placing, setPlacing]           = useState(false);
  const [orderResult, setOrderResult]   = useState(null);
  const [placingError, setPlacingError] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [rollNumber, setRollNumber]     = useState('');

  const convenienceFee = 0;
  const grandTotal = totalPrice + convenienceFee;

  async function handlePlaceOrder() {
    if (items.length === 0) return;
    
    if (!customerName.trim() || !rollNumber.trim()) {
      setPlacingError('Please enter your Name and Roll Number.');
      return;
    }

    setPlacing(true);
    setPlacingError('');
    try {
      const orderItems = items.map((i) => ({ menuItemId: i.item._id, quantity: i.quantity }));
      const customer = { name: customerName.trim(), rollNumber: rollNumber.trim() };
      
      const result = await placeOrderApi(orderItems, customer);
      setOrderResult(result);
      
      // Save rollNumber to local storage for tracking
      localStorage.setItem('crave_guest_roll', customer.rollNumber);
      
      clearCart();
      toast.success(`Order ${result.orderNumber} placed successfully!`);
    } catch (err) {
      setPlacingError(err.message || 'Failed to place order. Please try again.');
      toast.error('Order failed. Please try again.');
    } finally {
      setPlacing(false);
    }
  }

  // Order placed state
  if (orderResult) {
    return (
      <div className="cart-page page-enter">
        <div className="cart-order-placed">
          <div className="cart-placed-icon" aria-hidden="true">🎉</div>
          <h1 className="cart-placed-title">Order Placed!</h1>
          <div className="cart-placed-number" aria-label={`Order number ${orderResult.orderNumber}`}>
            {orderResult.orderNumber}
          </div>
          <p className="cart-placed-desc">
            Your order has been received. Track it live from the Order Tracking page.
          </p>
          <div className="cart-placed-actions">
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/student/orders/${orderResult.orderNumber}`, { state: { orderNumber: orderResult.orderNumber, rollNumber: customerName ? rollNumber : undefined } })}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Track Order
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/student/menu')}>
              Browse More
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart
  if (items.length === 0) {
    return (
      <div className="cart-page page-enter">
        <h1 className="cart-title">Your Cart</h1>
        <EmptyState
          icon="🛒"
          title="Your tray is empty"
          description="Find something delicious for your next order."
          action={
            <button className="btn btn-primary" onClick={() => navigate('/student/menu')}>
              Browse Menu
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="cart-page page-enter">
      <div className="cart-header">
        <h1 className="cart-title">Your Cart</h1>
        <span className="cart-item-count">{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
      </div>

      <div className="cart-layout">
        {/* LEFT — Cart Items */}
        <div className="cart-items-col">
          <div className="cart-items-card surface">
            <div className="cart-items-header">
              <span className="cart-items-label">Order Items</span>
              <button className="cart-clear-all" onClick={clearCart} aria-label="Clear all items">
                Clear All
              </button>
            </div>

            <div className="cart-items-list">
              {items.map(({ item, quantity }) => (
                <CartItem
                  key={item._id}
                  item={item}
                  quantity={quantity}
                  onQuantityChange={(qty) => updateQuantity(item._id, qty)}
                  onRemove={() => removeItem(item._id)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT — Checkout */}
        <div className="cart-checkout-col">
          {/* Order Summary */}
          <div className="cart-summary-card surface">
            <h2 className="cart-summary-title">Order Summary</h2>
            <div className="cart-summary-rows">
              {items.map(({ item, quantity }) => (
                <div key={item._id} className="cart-summary-row">
                  <span>{item.name} × {quantity}</span>
                  <span>₹{item.price * quantity}</span>
                </div>
              ))}
            </div>
            <div className="cart-summary-divider" />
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
              <span>₹{grandTotal}</span>
            </div>
          </div>

          {/* Pickup Time */}
          <div className="cart-section surface">
            <h2 className="cart-section-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Pickup Time
            </h2>
            <div className="cart-pickup-slots scroll-x" role="group" aria-label="Pickup time slots">
              {PICKUP_SLOTS.map((slot) => (
                <button
                  key={slot}
                  className={`cart-pickup-slot ${pickupSlot === slot ? 'cart-pickup-slot--active' : ''}`}
                  onClick={() => setPickupSlot(slot)}
                  aria-pressed={pickupSlot === slot}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="cart-section surface">
            <h2 className="cart-section-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              Payment Method
            </h2>
            <div className="cart-payment-methods" role="radiogroup" aria-label="Payment method">
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`cart-payment-option ${payMethod === m.id ? 'cart-payment-option--active' : ''}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={m.id}
                    checked={payMethod === m.id}
                    onChange={() => setPayMethod(m.id)}
                    className="cart-payment-radio"
                  />
                  <span className="cart-payment-icon" aria-hidden="true">{m.icon}</span>
                  <div>
                    <div className="cart-payment-label">{m.label}</div>
                    <div className="cart-payment-desc">{m.desc}</div>
                  </div>
                  {payMethod === m.id && (
                    <svg className="cart-payment-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                  )}
                </label>
              ))}
            </div>
            {payMethod === 'mock' && (
              <p className="cart-mock-note">
                🧪 Demo mode — order will be created without real payment processing.
              </p>
            )}
          </div>

          {/* Customer Info (Guest Checkout) */}
          <div className="cart-section surface">
            <h2 className="cart-section-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Student Details
            </h2>
            <div className="cart-customer-fields" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="Full Name"
                className="input-field"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Roll Number (e.g., 23MCA101)"
                className="input-field"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Error */}
          {placingError && (
            <div className="cart-error-banner" role="alert">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {placingError}
            </div>
          )}

          {/* Place Order */}
          <button
            className="btn btn-primary cart-place-btn"
            onClick={handlePlaceOrder}
            disabled={placing}
            aria-label={`Place order for ₹${grandTotal}`}
          >
            {placing ? (
              <>
                <span className="cart-spinner" aria-hidden="true" />
                Placing Order...
              </>
            ) : (
              <>
                Place Order · ₹{grandTotal}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
              </>
            )}
          </button>
          <p className="cart-disclaimer">Order number issued immediately. Payment at pickup.</p>
        </div>
      </div>

      {/* Mobile sticky place order */}
      <div className="cart-mobile-footer hide-desktop">
        <div className="cart-mobile-total">
          <span>Total</span>
          <span>₹{grandTotal}</span>
        </div>
        <button
          className="btn btn-primary cart-place-btn"
          onClick={handlePlaceOrder}
          disabled={placing}
          aria-label="Place order"
        >
          {placing ? 'Placing...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
}

function CartItem({ item, quantity, onQuantityChange, onRemove }) {
  const [imgError, setImgError] = useState(false);
  return (
    <div className="ci">
      <div className="ci-image">
        {!imgError && item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} onError={() => setImgError(true)} />
        ) : (
          <div className="ci-image-fallback" aria-hidden="true">{item.isVeg ? '🥗' : '🍗'}</div>
        )}
      </div>
      <div className="ci-body">
        <div className="ci-top">
          <div>
            <div className="ci-name">
              <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} aria-hidden="true" />
              {item.name}
            </div>
            <div className="ci-price">₹{item.price} each</div>
          </div>
          <button className="ci-remove" onClick={onRemove} aria-label={`Remove ${item.name}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
        <div className="ci-bottom">
          <div className="ci-qty">
            <button className="ci-qty-btn" onClick={() => onQuantityChange(quantity - 1)} aria-label="Decrease">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <span className="ci-qty-count" aria-live="polite">{quantity}</span>
            <button className="ci-qty-btn ci-qty-btn--add" onClick={() => onQuantityChange(quantity + 1)} aria-label="Increase">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          </div>
          <div className="ci-subtotal">₹{item.price * quantity}</div>
        </div>
      </div>
    </div>
  );
}
