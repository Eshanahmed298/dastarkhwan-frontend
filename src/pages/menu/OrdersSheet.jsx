import Sheet from '../../components/Sheet.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLive } from '../../hooks/useLive.js';
import { api } from '../../lib/api.js';
import { clock, GUEST_STEPS, rs } from '../../lib/format.js';

function OrderCard({ order, onCancel }) {
  const current = GUEST_STEPS.findIndex(([status]) => status === order.status);
  return (
    <div className="ocard">
      <div className="oh">
        <b>Order #{order.id}</b>
        <span className="muted small">{clock(order.createdAt)}</span>
      </div>
      {order.status === 'cancelled' ? (
        <p>
          <span className="pill cancelled">Cancelled</span>
        </p>
      ) : (
        <ol className="prog">
          {GUEST_STEPS.map(([status, label], i) => (
            <li key={status} className={i < current ? 'done' : i === current ? 'cur' : ''}>
              {label}
            </li>
          ))}
        </ol>
      )}
      <ul>
        {order.items.map((item) => (
          <li key={item.name}>
            {item.qty} {'×'} {item.name}
          </li>
        ))}
      </ul>
      <div className="oh" style={{ marginTop: 10 }}>
        <b>{rs(order.total)}</b>
        {(order.status === 'pending' || order.status === 'new') && (
          <button className="btn sm danger" onClick={() => onCancel(order.id)}>
            Cancel order
          </button>
        )}
      </div>
    </div>
  );
}

export default function OrdersSheet({ table, onClose }) {
  const { mine } = useCart();
  const toast = useToast();
  const orders = useLive(() => api.trackOrders(mine), ['orders'], { enabled: mine.length > 0 });
  const pending = useLive(() => api.pendingCalls(table), ['calls']);
  const waiting = pending.data?.types ?? [];

  async function call(type) {
    try {
      await api.createCall(table, type);
      await pending.reload();
      toast(type === 'bill' ? 'Bill requested. A waiter will bring it.' : 'Waiter called. Someone will be with you shortly.');
    } catch (err) {
      toast(err.message);
    }
  }

  async function cancel(id) {
    try {
      await api.cancelOrder(id, table);
      await orders.reload();
      toast('Order cancelled');
    } catch (err) {
      toast(err.message);
    }
  }

  return (
    <Sheet title="Your orders" subtitle={`Table ${table}`} onClose={onClose}>
      <div className="callrow">
        <button className="btn sm" disabled={waiting.includes('waiter')} onClick={() => call('waiter')}>
          {waiting.includes('waiter') ? 'Waiter is coming' : 'Call waiter'}
        </button>
        <button className="btn sm" disabled={waiting.includes('bill')} onClick={() => call('bill')}>
          {waiting.includes('bill') ? 'Bill requested' : 'Request bill'}
        </button>
      </div>
      {(orders.data ?? []).length === 0 && <p className="muted">You have not placed an order yet.</p>}
      {(orders.data ?? []).map((order) => (
        <OrderCard key={order.id} order={order} onCancel={cancel} />
      ))}
    </Sheet>
  );
}
