/**
 * One shared Server-Sent Events connection. The server says "orders changed",
 * and every screen that shows orders loads fresh data.
 */
let source = null;
const listeners = new Set();

function connect() {
  if (source || typeof EventSource === 'undefined') return;
  source = new EventSource('/api/events');
  let dropped = false;

  source.addEventListener('change', (event) => {
    let topic;
    try {
      topic = JSON.parse(event.data).topic;
    } catch {
      return;
    }
    listeners.forEach((l) => l.topics.includes(topic) && l.run());
  });
  source.onerror = () => {
    dropped = true; // the browser reconnects by itself
  };
  source.onopen = () => {
    if (dropped) {
      dropped = false;
      listeners.forEach((l) => l.run()); // catch up on anything missed
    }
  };
}

export function subscribe(topics, run) {
  connect();
  const listener = { topics, run };
  listeners.add(listener);
  return () => listeners.delete(listener);
}
