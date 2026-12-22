import { useState } from 'react';
import StaffGate from '../components/StaffGate.jsx';
import AdminMenu from './admin/AdminMenu.jsx';
import AdminOrders from './admin/AdminOrders.jsx';
import AdminOverview from './admin/AdminOverview.jsx';
import AdminSettings from './admin/AdminSettings.jsx';
import AdminReviews from './admin/AdminReviews.jsx';

const TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'overview', label: 'Overview' },
  { id: 'menu', label: 'Menu' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'settings', label: 'Settings' },
];

export default function AdminPage() {
  const [tab, setTab] = useState('orders');

  return (
    <StaffGate area="admin area">
      <div className="wrap pad">
        <div className="subtabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className="chip"
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'orders' && <AdminOrders />}
        {tab === 'overview' && <AdminOverview />}
        {tab === 'menu' && <AdminMenu />}
        {tab === 'reviews' && <AdminReviews />}
        {tab === 'settings' && <AdminSettings />}
      </div>
    </StaffGate>
  );
}
