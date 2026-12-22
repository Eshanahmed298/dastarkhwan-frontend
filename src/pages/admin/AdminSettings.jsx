import { useState } from 'react';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLive } from '../../hooks/useLive.js';
import { api } from '../../lib/api.js';

function SettingsForm({ initial, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: initial.name,
    tables: initial.tables,
    tax: initial.tax,
    pin: '',
    requireApproval: initial.requireApproval !== false,
  });
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        name: form.name.trim(),
        tables: Number(form.tables),
        tax: Number(form.tax),
        requireApproval: form.requireApproval,
      };
      if (form.pin) body.pin = form.pin;
      await api.staff.saveSettings(body);
      setForm((f) => ({ ...f, pin: '' }));
      toast('Settings saved');
      onSaved();
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form" style={{ maxWidth: 520 }} onSubmit={submit}>
      <div>
        <label className="fld" htmlFor="s-name">
          Restaurant name
        </label>
        <input id="s-name" type="text" required maxLength={60} value={form.name} onChange={set('name')} />
      </div>
      <div className="g2">
        <div>
          <label className="fld" htmlFor="s-tables">
            Number of tables
          </label>
          <input id="s-tables" type="number" required min="1" max="60" value={form.tables} onChange={set('tables')} />
        </div>
        <div>
          <label className="fld" htmlFor="s-tax">
            Sales tax (%)
          </label>
          <input id="s-tax" type="number" required min="0" max="30" step="0.5" value={form.tax} onChange={set('tax')} />
        </div>
      </div>
      <label className="opt">
        <input
          type="checkbox"
          checked={form.requireApproval}
          onChange={(e) => setForm((f) => ({ ...f, requireApproval: e.target.checked }))}
        />
        Admin must approve each order before the kitchen sees it
      </label>
      <div>
        <label className="fld" htmlFor="s-pin">
          New staff PIN (leave empty to keep the current one)
        </label>
        <input
          id="s-pin"
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          pattern="\d{4,8}"
          title="4 to 8 digits"
          value={form.pin}
          onChange={set('pin')}
        />
      </div>
      <div className="btns">
        <button className="btn primary sm" type="submit" disabled={busy}>
          Save settings
        </button>
      </div>
    </form>
  );
}

export default function AdminSettings() {
  const settings = useLive(api.staff.settings, ['settings']);
  const toast = useToast();

  async function act(action, success) {
    try {
      await action();
      toast(success);
    } catch (err) {
      toast(err.message);
    }
  }

  if (settings.loading) return <p className="state">Loading...</p>;
  if (!settings.data) return <p className="state err">{settings.error?.message ?? 'Could not load settings'}</p>;

  return (
    <>
      <div className="rowhead">
        <h2>Settings</h2>
      </div>
      <SettingsForm initial={settings.data} onSaved={settings.reload} />

      <h3 className="grp">Data</h3>
      <div className="danger-zone">
        <ConfirmButton
          label="Clear all orders"
          confirmLabel="Tap again to clear all orders"
          onConfirm={() => act(api.staff.clearOrders, 'All orders cleared')}
        />
        <ConfirmButton
          label="Reset demo data"
          confirmLabel="Tap again to reset everything"
          onConfirm={() => act(api.staff.reset, 'Demo data restored')}
        />
      </div>

      <h3 className="grp">About the database</h3>
      <div className="box">
        <p>
          Data is stored by the server in <code>server/data/db.json</code> through <code>localdb.js</code>.
        </p>
        <p>Resetting brings back the demo menu and the first PIN (1234).</p>
      </div>
    </>
  );
}
