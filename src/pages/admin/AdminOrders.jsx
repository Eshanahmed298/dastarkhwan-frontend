import { useEffect, useRef } from 'react';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLive } from '../../hooks/useLive.js';
import { useNow } from '../../hooks/useNow.js';
import { api } from '../../lib/api.js';
import { agoText, clock, rs, STATUS_LABEL } from '../../lib/format.js';
import { beep } from '../../lib/sound.js';

/** New orders wait here. The admin approves them, and only then does the kitchen see them. */
export default function AdminOrders() {
  const orders = useLive(api.staff.orders, ['orders']);
  const settings = useLive(api.staff.settings, ['settings']);
  const toast = useToast();
  const now = useNow(30000);
  const list = orders.data ?? [];
  const pending = list.filter((o) => o.status === 'pending').sort((a, b) => a.createdAt - b.createdAt);
  const handled = list.filter((o) => o.status !== 'pending').slice(0, 10);

  // Beep when a new order arrives (not when the page first loads).
  const last = useRef(null);
  useEffect(() => {
    if (!orders.data) return;
    if (last.current !== null && pending.length > last.current) beep();
    last.current = pending.length;
  }, [orders.data, pending.length]);

  async function decide(id, status, message) {
    try {
      await api.staff.setStatus(id, status);
      await orders.reload();
      toast(message);
    } catch (err) {
      toast(err.message);
      orders.reload();
    }
  }

  if (orders.loading) return <p className="state">Loading orders...</p>;
  if (!orders.data) return <p className="state err">{orders.error?.message ?? 'Could not load orders'}</p>;

  const approvalOff = settings.data && settings.data.requireApproval === false;

  return (
    <>
      <div className="rowhead">
        <h2>Orders waiting for approval</h2>
        <span className="pill">{pending.length} waiting</span>
      </div>

      {approvalOff && (
        <div className="box" style={{ marginBottom: 16 }}>
          <p>
            Approval is turned off, so new orders go straight to the kitchen. Turn it on in Settings to review orders
            here first.
          </p>
        </div>
      )}

      {pending.length === 0 ? (
        <p className="none">No orders are waiting. New orders from guests appear here first.</p>
      ) : (
        <div className="pendinggrid">
          {pending.map((o) => {
            const late = now - o.createdAt > 5 * 60000;
            return (
              <article className={`docket${late ? ' late' : ''}`} key={o.id}>
                <header>
                  <span className="no">#{o.id}</span>
                  <span className="tbl">Table {o.table}</span>
                  <span className="ago">{agoText(o.createdAt, now)}</span>
                </header>
                <ul>
                  {o.items.map((item) => (
                    <li key={item.id}>
                      <b>
                        {item.qty} {'×'}
                      </b>
                      <span>{item.name}</span>
                      <span className="muted" style={{ marginLeft: 'auto' }}>
                        {rs(item.price * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>
                {o.note && <div className="note">Note: {o.note}</div>}
                <p className="muted small" style={{ margin: '10px 0 0' }}>
                  {o.pay} {'·'} Subtotal {rs(o.sub)} + tax {rs(o.tax)} = <b>{rs(o.total)}</b>
                </p>
                <footer>
                  <button
                    className="btn primary sm"
                    onClick={() => decide(o.id, 'new', `Order #${o.id} sent to the kitchen`)}
                  >
                    Approve and send to kitchen
                  </button>
                  <ConfirmButton
                    label="Reject"
                    confirmLabel="Tap to reject"
                    onConfirm={() => decide(o.id, 'cancelled', `Order #${o.id} rejected`)}
                  />
                </footer>
              </article>
            );
          })}
        </div>
      )}

      <h3 className="grp">Recently handled</h3>
      {handled.length === 0 ? (
        <p className="muted">Nothing yet.</p>
      ) : (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Table</th>
                <th>Total</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {handled.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.table}</td>
                  <td>{rs(o.total)}</td>
                  <td>
                    <span className={`pill ${o.status}`}>{STATUS_LABEL[o.status]}</span>
                  </td>
                  <td>{clock(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
