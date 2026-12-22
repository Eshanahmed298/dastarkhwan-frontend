import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

/** Shows its children only after a staff login. */
export default function StaffGate({ area, children }) {
  const { status, login } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (status === 'checking') {
    return (
      <div className="wrap">
        <p className="state">Checking your login...</p>
      </div>
    );
  }
  if (status === 'in') return children;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(pin.trim());
    } catch (err) {
      setError(err.message);
      setPin('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap narrow pad">
      <form className="gate" onSubmit={submit}>
        <h2>Staff area</h2>
        <p className="muted">Enter the staff PIN to open the {area}.</p>
        <div>
          <label className="fld" htmlFor="pin">
            PIN
          </label>
          <input
            id="pin"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            autoFocus
          />
        </div>
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
        <button className="btn primary" type="submit" disabled={busy || !pin}>
          {busy ? 'Checking...' : 'Unlock'}
        </button>
        <p className="muted small">The first PIN is 1234. Change it in Admin, then Settings.</p>
      </form>
    </div>
  );
}
