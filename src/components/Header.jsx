import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useLive } from '../hooks/useLive.js';
import { api } from '../lib/api.js';

function NavItem({ to, active, children }) {
  return (
    <Link to={to} aria-current={active ? 'page' : undefined}>
      {children}
    </Link>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const { table } = useCart();
  const { status, logout } = useAuth();
  const ref = useRef(null);

  const menu = useLive(api.menu, ['menu', 'settings']);
  const orders = useLive(api.staff.orders, ['orders'], { enabled: status === 'in' });
  const list = status === 'in' ? (orders.data ?? []) : [];
  const newCount = list.filter((o) => o.status === 'new').length;
  const pendingCount = list.filter((o) => o.status === 'pending').length;

  // The sticky category bar sits just under this header, so share its height.
  useEffect(() => {
    const el = ref.current;
    const set = () => document.documentElement.style.setProperty('--hh', `${el.offsetHeight}px`);
    set();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(set);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onMenu = pathname.startsWith('/table');
  const onHome = pathname === '/';

  return (
    <header className="top" ref={ref}>
      <div className="wrap">
        <Link className="brand" to="/" aria-label="Dastarkhwan home">
          {menu.data?.settings.name ?? 'Dastarkhwan'}<small>Food · Family · Flavour</small>
        </Link>
        <nav className="tabs" aria-label="Sections">
          <NavItem to="/" active={onHome}>Home</NavItem>
          <NavItem to={`/table/${table}`} active={onMenu}>
            Menu
          </NavItem>
          <NavItem to="/kitchen" active={pathname === '/kitchen'}>
            Kitchen
            {newCount > 0 && (
              <span className="badge" aria-label={`${newCount} new orders`}>
                {newCount}
              </span>
            )}
          </NavItem>
          <NavItem to="/admin" active={pathname === '/admin'}>
            Admin
            {pendingCount > 0 && (
              <span className="badge" aria-label={`${pendingCount} orders waiting for approval`}>
                {pendingCount}
              </span>
            )}
          </NavItem>
          <NavItem to="/qr" active={pathname === '/qr'}>
            QR codes
          </NavItem>
          {status === 'in' && (
            <button className="logout" onClick={logout}>
              Log out
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
