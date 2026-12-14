import { Outlet } from 'react-router-dom';
import AdminTopBar from './AdminTopBar.jsx';
import './AdminLayout.css';

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminTopBar />
      <main className="admin-content" role="main">
        <Outlet />
      </main>
    </div>
  );
}
