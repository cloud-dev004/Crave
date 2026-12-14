/**
 * CRAVE — Student Layout Shell
 * Desktop: Horizontal Top Navigation + Full Width Content
 * Mobile: Topbar Header + Content + Bottom Nav
 */
import { NavLink, Outlet } from 'react-router-dom';
import TopBar from './TopBar.jsx';
import CartDrawer from '../cart/CartDrawer.jsx';
import MobileCartBar from '../cart/MobileCartBar.jsx';
import FloatingAIAssistant from './FloatingAIAssistant.jsx';
import './StudentLayout.css';

const BOTTOM_NAV = [
  {
    to: '/student',
    exact: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    label: 'Home',
  },
  {
    to: '/student/menu',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
      </svg>
    ),
    label: 'Menu',
  },
  {
    to: '/student/assistant',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
    label: 'AI',
  }
];

export default function StudentLayout() {
  return (
    <div className="student-layout">
      {/* Top Header Navigation */}
      <TopBar />

      {/* Main Content Area */}
      <main className="student-layout-content" id="main-content">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav hide-desktop" aria-label="Bottom navigation">
        {BOTTOM_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.exact}
            className={({ isActive }) =>
              `bottom-nav-item ${isActive ? 'bottom-nav-item--active' : ''}`
            }
            aria-label={item.label}
          >
            <span className="bottom-nav-icon" aria-hidden="true">{item.icon}</span>
            <span className="bottom-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Mobile Cart Floating Bar */}
      <MobileCartBar />

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Floating AI Assistant */}
      <FloatingAIAssistant />
    </div>
  );
}
