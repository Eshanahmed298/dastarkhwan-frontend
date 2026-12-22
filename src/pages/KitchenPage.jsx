import { useEffect, useRef } from 'react';
import StaffGate from '../components/StaffGate.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLive } from '../hooks/useLive.js';
import { useNow } from '../hooks/useNow.js';
import { api } from '../lib/api.js';
import { agoText, clock, rs, STATUS_LABEL } from '../lib/format.js';
import { beep } from '../lib/sound.js';

const COLUMNS = [
  { status: 'new', title: 'New', action: 'Start cooking', next: 'preparing' },
  { status: 'preparing', title: 'Cooking', action: 'Mark ready', next: 'ready' },
  { status: 'ready', title: 'Ready to serve', action: 'Mark served', next: 'served' },
];

function Docket({ order, column, now, onMove }) {
  const late = order.status === 'new' && now - order.createdAt > 10 * 60000;
  return (
    <article className={`docket${late ? ' late' : ''}`}>
      <header>
        <span className="no">#{order.id}</span>
        <span className="tbl">Table {order.table}</span>
        <span className="ago">{agoText(order.createdAt, now)}</span>
      </header>
      <ul>
        {order.items.map((item) => (
          <li key={item.id}>
            <b>{item.qty} {'×'}</b>
            <span>{item.name}</span>
          </li>
        ))}
      </ul>
      {order.note && <div className="note">Note: {order.note}</div>}
      <p className="muted small" style={{ margin: '10px 0 0' }}>
        {order.pay} {'·'} {rs(order.total)}
      </p>
      <footer>
        <button className="btn primary sm" onClick={() => onMove(order.id, column.next)}>
          {column.action}
        </button>
        {order.status !== 'ready' && (
          <button className="btn sm danger" onClick={() => onMove(order.id, 'cancelled')}>
            Cancel
          </button>
        )}
      </footer>
    </article>
  );
}

function Board() {
  const orders = useLive(api.staff.orders, ['orders']);
  const calls = useLive(api.staff.calls, ['calls']);
  const toast = useToast();
  const now = useNow(30000);
  const list = orders.data ?? [];

  // Play a short sound when a new order arrives (not when the page first loads).
  const lastNew = useRef(null);
  useEffect(() => {
    if (!orders.data) return;
    const count = orders.data.filter((o) => o.status === 'new').length;
    if (lastNew.current !== null && count > lastNew.current) beep();
    lastNew.current = count;
  }, [orders.data]);

  async function move(id, status) {
    try {
      await api.staff.setStatus(id, status);
      await orders.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  async function callDone(id) {
    try {
      await api.staff.doneCall(id);
      await calls.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  const startOfDay = new Date().setHours(0, 0, 0, 0);
  const sales = list
    .filter((o) => o.createdAt >= startOfDay && ['new', 'preparing', 'ready', 'served'].includes(o.status))
    .reduce((sum, o) => sum + o.total, 0);
  const open = list.filter((o) => ['new', 'preparing', 'ready'].includes(o.status)).length;
  const closed = list
    .filter((o) => o.status === 'served' || o.status === 'cancelled')
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5);

  return (
    <div className="wrap pad">
      <div className="rowhead">
        <h2>Kitchen</h2>
        <div className="stats">
          <span className="pill">Open orders: {open}</span>
          <span className="pill">Sales today: {rs(sales)}</span>
        </div>
      </div>

      {(calls.data ?? []).length > 0 && (
        <div className="calls">
          {calls.data.map((c) => (
            <div className="call" key={c.id}>
              Table {c.table} {'·'} {c.type === 'bill' ? 'wants the bill' : 'needs a waiter'}
              <button className="btn sm" onClick={() => callDone(c.id)}>
                Done
              </button>
            </div>
          ))}
        </div>
      )}

      {orders.loading && <p className="state">Loading orders...</p>}
      {orders.error && !orders.data && <p className="state err">{orders.error.message}</p>}

      <div className="board">
        {COLUMNS.map((column) => {
          const inColumn = list.filter((o) => o.status === column.status).sort((a, b) => a.createdAt - b.createdAt);
          return (
            <section className="col" key={column.status}>
              <h2>
                <span>{column.title}</span>
                <span>{inColumn.length}</span>
              </h2>
              {inColumn.length === 0 ? (
                <p className="none">No orders here.</p>
              ) : (
                inColumn.map((order) => (
                  <Docket key={order.id} order={order} column={column} now={now} onMove={move} />
                ))
              )}
            </section>
          );
        })}
      </div>

      {closed.length > 0 && (
        <section className="closed">
          <h3>Recently closed</h3>
          {closed.map((o) => (
            <div key={o.id}>
              <b>#{o.id}</b>
              <span>Table {o.table}</span>
              <span>
                {STATUS_LABEL[o.status]} at {clock(o.updatedAt)}
              </span>
              <span>{rs(o.total)}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

export default function KitchenPage() {
  return (
    <StaffGate area="kitchen board">
      <Board />
    </StaffGate>
  );
}
