import { useState } from 'react';
import Sheet from '../../components/Sheet.jsx';
import Stepper from '../../components/Stepper.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { api } from '../../lib/api.js';
import { PAY_METHODS, rs } from '../../lib/format.js';

export default function CartSheet({ table, lines, totals, taxRate, onClose, onPlaced }) {
  const { setQty, note, setNote, pay, setPay, clear, addMine } = useCart();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function place() {
    setBusy(true);
    setError('');
    try {
      const order = await api.createOrder({
        table,
        items: lines.map((l) => ({ id: l.item.id, qty: l.qty })),
        note: note.trim(),
        pay,
      });
      clear();
      addMine(order.id);
      toast(`Order #${order.id} sent to the kitchen`);
      onPlaced();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet title="Your order" subtitle={`Table ${table}`} onClose={onClose}>
      {lines.length === 0 ? (
        <>
          <p className="muted">Nothing here yet. Add dishes from the menu.</p>
          <button className="btn" onClick={onClose}>
            Back to menu
          </button>
        </>
      ) : (
        <>
          <ul className="lines">
            {lines.map(({ item, qty }) => (
              <li key={item.id}>
                <div className="ln">
                  <b>{item.name}</b>
                  <span className="muted">{rs(item.price)} each</span>
                </div>
                <Stepper qty={qty} onChange={(q) => setQty(item.id, q)} name={item.name} />
                <span className="lt">{rs(item.price * qty)}</span>
              </li>
            ))}
          </ul>

          <label className="fld" htmlFor="note">
            Note for the kitchen
          </label>
          <textarea
            id="note"
            rows={2}
            maxLength={300}
            placeholder="Less spicy, no onions, allergies"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <fieldset className="pay">
            <legend>How will you pay?</legend>
            {PAY_METHODS.map((method) => (
              <label className="opt" key={method}>
                <input type="radio" name="pay" value={method} checked={pay === method} onChange={() => setPay(method)} />
                {method}
              </label>
            ))}
          </fieldset>

          <dl className="sum">
            <div>
              <dt>Subtotal</dt>
              <dd>{rs(totals.sub)}</dd>
            </div>
            <div>
              <dt>Sales tax ({taxRate}%)</dt>
              <dd>{rs(totals.tax)}</dd>
            </div>
            <div className="tot">
              <dt>Total</dt>
              <dd>{rs(totals.total)}</dd>
            </div>
          </dl>

          {error && (
            <p className="err" role="alert">
              {error}
            </p>
          )}
          <button className="btn primary block" onClick={place} disabled={busy}>
            {busy ? 'Sending...' : `Place order · ${rs(totals.total)}`}
          </button>
        </>
      )}
    </Sheet>
  );
}
