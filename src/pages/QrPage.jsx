import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import StaffGate from '../components/StaffGate.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLive } from '../hooks/useLive.js';
import { api } from '../lib/api.js';

function QrGrid({ settings, reload }) {
  const toast = useToast();
  const origin = window.location.origin;
  const [base, setBase] = useState(settings.publicUrl || origin);
  const cleanBase = base.trim().replace(/\/+$/, '');

  async function saveBase() {
    try {
      await api.staff.saveSettings({ publicUrl: cleanBase === origin ? '' : cleanBase });
      await reload();
      toast('Website address saved');
    } catch (err) {
      toast(err.message);
    }
  }

  const tables = Array.from({ length: settings.tables }, (_, i) => i + 1);

  return (
    <div className="wrap pad">
      <div className="rowhead">
        <h2>Table QR codes</h2>
        <div className="actions noprint">
          <button className="btn primary sm" onClick={() => window.print()}>
            Print all codes
          </button>
        </div>
      </div>

      <div className="noprint">
        <label className="fld" htmlFor="base">
          Website address the codes open
        </label>
        <div className="addcat" style={{ maxWidth: 520 }}>
          <input id="base" type="url" value={base} onChange={(e) => setBase(e.target.value)} />
          <button className="btn sm" onClick={saveBase}>
            Save
          </button>
        </div>
        <p className="muted small">
          Phones cannot open <code>localhost</code>. While testing, use your computer's address on the Wi-Fi, for example{' '}
          <code>http://192.168.1.20:5173</code>. For a real restaurant, use your public website address.
        </p>
      </div>

      <div className="qrgrid">
        {tables.map((n) => {
          const url = `${cleanBase}/table/${n}`;
          return (
            <figure className="qrcard" key={n}>
              <div className="qr">
                <QRCodeSVG value={url} size={168} level="M" bgColor="#ffffff" fgColor="#000000" />
              </div>
              <figcaption>
                <b>Table {n}</b>
                <span className="url">{url}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

function QrContent() {
  const settings = useLive(api.staff.settings, ['settings']);
  if (settings.loading) {
    return (
      <div className="wrap">
        <p className="state">Loading...</p>
      </div>
    );
  }
  if (!settings.data) {
    return (
      <div className="wrap">
        <p className="state err">{settings.error?.message ?? 'Could not load settings'}</p>
      </div>
    );
  }
  // key: start fresh if the saved address or table count changes elsewhere
  return (
    <QrGrid
      key={`${settings.data.publicUrl}|${settings.data.tables}`}
      settings={settings.data}
      reload={settings.reload}
    />
  );
}

export default function QrPage() {
  return (
    <StaffGate area="QR codes">
      <QrContent />
    </StaffGate>
  );
}
