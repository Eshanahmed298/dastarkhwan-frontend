export const rs = (n) => `Rs ${Math.round(n).toLocaleString('en-US')}`;

export const clock = (t) => {
  if (t === null || t === undefined || t === '') return '--';
  const date = new Date(t);
  if (Number.isNaN(date.getTime())) return '--';
  return new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
};

export const agoText = (t, now = Date.now()) => {
  const minutes = Math.max(0, Math.floor((now - t) / 60000));
  return minutes < 1 ? 'just now' : `${minutes} min`;
};

/** Status names shown to staff. */
export const STATUS_LABEL = {
  pending: 'Awaiting approval',
  new: 'Sent to kitchen',
  preparing: 'Preparing',
  ready: 'Ready',
  served: 'Served',
  cancelled: 'Cancelled',
};

/** The steps a guest sees while following an order. */
export const GUEST_STEPS = [
  ['pending', 'Sent'],
  ['new', 'Accepted'],
  ['preparing', 'Preparing'],
  ['ready', 'Ready'],
  ['served', 'Served'],
];

export const PAY_METHODS = ['Cash at table', 'Card at table', 'Pay at counter'];
