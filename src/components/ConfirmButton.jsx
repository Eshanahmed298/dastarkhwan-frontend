import { useEffect, useRef, useState } from 'react';

/** A button that needs a second tap within 4 seconds, for actions that cannot be undone. */
export default function ConfirmButton({ label, confirmLabel, onConfirm, className = 'btn sm danger' }) {
  const [armed, setArmed] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  function click() {
    if (!armed) {
      setArmed(true);
      timer.current = setTimeout(() => setArmed(false), 4000);
      return;
    }
    clearTimeout(timer.current);
    setArmed(false);
    onConfirm();
  }

  return (
    <button className={className} onClick={click}>
      {armed ? confirmLabel : label}
    </button>
  );
}
