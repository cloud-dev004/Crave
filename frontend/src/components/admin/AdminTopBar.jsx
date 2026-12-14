/**
 * CRAVE — Admin Top Bar Navigation
 * Horizontal top navigation header for Admin portal.
 */
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import './AdminTopBar.css';

export default function AdminTopBar() {
  const { user, logout } = useAuth();

  return (
    <header className="admin-topbar" role="banner">
      <div className="admin-topbar-container">
        {/* Brand */}
        <NavLink to="/admin" className="admin-topbar-brand">
          <span className="admin-topbar-flame">🔥</span>
          <span className="admin-topbar-brand-name">
            CRAVE<span className="admin-topbar-badge">ADMIN</span>
          </span>
        </NavLink>

        {/* Desktop Links */}
        <nav className="admin-topbar-nav" aria-label="Admin Navigation">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/menu"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`
            }
          >
            Menu Management
          </NavLink>
          <NavLink
            to="/admin/chef"
            className={({ isActive }) =>
              `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`
            }
          >
            Chef
          </NavLink>
        </nav>

        {/* User & Logout */}
        <div className="admin-topbar-actions">
          <div className="admin-topbar-user hide-mobile">
            <span className="admin-user-avatar">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </span>
            <span className="admin-user-name">{user?.name || 'Admin'}</span>
          </div>
          <button
            className="btn btn-secondary btn-sm admin-logout-btn"
            onClick={logout}
            title="Logout"
            aria-label="Logout"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
