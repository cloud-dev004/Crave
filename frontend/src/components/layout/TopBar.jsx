/**
 * CRAVE — Top Bar Navigation Component
 * Modern horizontal header navigation for Desktop, Tablet, and Mobile views.
 */
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import './TopBar.css';

export default function TopBar() {
  const { totalItems, setIsOpen } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleTrackOrderClick = (e) => {
    e.preventDefault();
    if (location.pathname === '/student') {
      const el = document.querySelector('.track-order-card');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }
    navigate('/student', { replace: false });
    setTimeout(() => {
      const el = document.querySelector('.track-order-card');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  return (
    <header className="topbar" role="banner">
      <div className="topbar-container">
        {/* Brand Logo */}
        <NavLink to="/student" className="topbar-brand" aria-label="CRAVE Home">
          <span className="topbar-brand-flame" aria-hidden="true">🔥</span>
          <span className="topbar-brand-name">CRAVE</span>
        </NavLink>

        {/* Desktop Navigation Links */}
        <nav className="topbar-nav hide-mobile" aria-label="Primary navigation">
          <NavLink
            to="/student"
            end
            className={({ isActive }) =>
              `topbar-nav-link ${isActive ? 'topbar-nav-link--active' : ''}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/student/menu"
            className={({ isActive }) =>
              `topbar-nav-link ${isActive ? 'topbar-nav-link--active' : ''}`
            }
          >
            Menu
          </NavLink>
          <NavLink
            to="/student/assistant"
            className={({ isActive }) =>
              `topbar-nav-link ${isActive ? 'topbar-nav-link--active' : ''}`
            }
          >
            AI Assistant
          </NavLink>
          <a
            href="#track-order"
            className="topbar-nav-link"
            onClick={handleTrackOrderClick}
          >
            Track Order
          </a>
        </nav>

        {/* Actions (Cart & Quick Actions) */}
        <div className="topbar-actions">
          <button
            className="topbar-cart-btn"
            onClick={() => setIsOpen(true)}
            aria-label={`Cart — ${totalItems} items`}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span className="topbar-cart-label hide-mobile">Cart</span>
            {totalItems > 0 && (
              <span className="topbar-cart-count" aria-live="polite">
                {totalItems}
              </span>
            )}
          </button>

          <button
            className="topbar-staff-btn"
            onClick={() => navigate('/login')}
            aria-label="Staff Login"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            <span className="hide-mobile">Staff Login</span>
          </button>
        </div>
      </div>
    </header>
  );
}
