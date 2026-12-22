export default function Stepper({ qty, onChange, name, autoFocusPlus = false }) {
  return (
    <div className="step">
      <button aria-label={`Remove one ${name}`} onClick={() => onChange(qty - 1)}>
        {'−'}
      </button>
      <output>{qty}</output>
      <button aria-label={`Add one more ${name}`} onClick={() => onChange(qty + 1)} autoFocus={autoFocusPlus}>
        +
      </button>
    </div>
  );
}
