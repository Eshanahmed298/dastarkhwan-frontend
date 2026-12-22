import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useLive } from '../hooks/useLive.js';
import { api } from '../lib/api.js';
import { rs } from '../lib/format.js';
import { calcTotals } from '../lib/totals.js';
import CartSheet from './menu/CartSheet.jsx';
import MenuItem from './menu/MenuItem.jsx';
import OrdersSheet from './menu/OrdersSheet.jsx';

function MenuView({ settings, items, table }) {
  const { cart, setQty, mine } = useCart();
  const [query, setQuery] = useState('');
  const [sheet, setSheet] = useState(null); // 'cart' | 'orders' | null
  const closeSheet = useCallback(() => setSheet(null), []);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const lines = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, qty]) => ({ item: byId.get(id), qty }))
        .filter((l) => l.item && l.item.avail),
    [cart, byId],
  );
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const totals = calcTotals(lines, settings.tax);

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) => !q || `${i.name} ${i.desc} ${i.cat}`.toLowerCase().includes(q),
  );
  const cats = settings.cats.filter((c) => items.some((i) => i.cat === c));

  function jump(cat) {
    const el = document.getElementById(`cat-${cats.indexOf(cat)}`);
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }

  return (
    <div className="wrap narrow">
      <div className="hero">
        <span className="tablepill">Table {table}</span>
        <h1>{settings.name}</h1>
        <p>Pick your dishes and send the order to the kitchen. No need to wait for a waiter.</p>
      </div>

      <div className="tools">
        <input
          type="search"
          placeholder="Search dishes"
          aria-label="Search dishes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="catbar">
        <div className="chips">
          {cats.map((c) => (
            <button key={c} className="chip" onClick={() => jump(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {cats.map((cat, index) => {
        const dishes = visible.filter((i) => i.cat === cat);
        if (!dishes.length) return null;
        return (
          <section className="cat" id={`cat-${index}`} key={cat}>
            <h2>{cat}</h2>
            {dishes.map((item) => (
              <MenuItem key={item.id} item={item} qty={cart[item.id] || 0} onQty={(n) => setQty(item.id, n)} />
            ))}
          </section>
        );
      })}
      {visible.length === 0 && <p className="empty">No dishes match. Try another search or filter.</p>}
      <div style={{ height: 120 }} />

      {!sheet && (count > 0 || mine.length > 0) && (
        <div className="cartbar">
          <div className="in">
            {mine.length > 0 && (
              <button className="btn" onClick={() => setSheet('orders')}>
                My orders
              </button>
            )}
            {count > 0 && (
              <button className="btn primary" onClick={() => setSheet('cart')}>
                <span>
                  View order {'·'} {count} item{count > 1 ? 's' : ''}
                </span>
                <span>{rs(totals.total)}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {sheet === 'cart' && (
        <CartSheet
          table={table}
          lines={lines}
          totals={totals}
          taxRate={settings.tax}
          onClose={closeSheet}
          onPlaced={() => setSheet('orders')}
        />
      )}
      {sheet === 'orders' && <OrdersSheet table={table} onClose={closeSheet} />}
    </div>
  );
}

export default function MenuPage() {
  const { tableId } = useParams();
  const table = Math.max(1, parseInt(tableId, 10) || 1);
  const { setTable } = useCart();
  const { data, error, loading, reload } = useLive(api.menu, ['menu', 'settings']);

  useEffect(() => setTable(table), [table, setTable]);

  if (loading) {
    return (
      <div className="wrap">
        <p className="state">Loading the menu...</p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="wrap">
        <p className="state">
          <span className="err">{error?.message ?? 'Could not load the menu'}</span>
          <button className="btn" onClick={reload}>
            Try again
          </button>
        </p>
      </div>
    );
  }
  if (table > data.settings.tables) {
    return (
      <div className="wrap">
        <p className="state">
          Table {table} does not exist. This restaurant has {data.settings.tables} tables.
        </p>
      </div>
    );
  }
  return <MenuView settings={data.settings} items={data.items} table={table} />;
}
