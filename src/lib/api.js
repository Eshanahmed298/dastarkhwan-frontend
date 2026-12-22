
const TOKEN_KEY = 'dk.token';

/** Staff login token lives only in this browser tab session. */
export const tokenStore = {
  get() {
    try {
      return sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      sessionStorage.setItem(TOKEN_KEY, token);
    } catch {}
  },
  clear() {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
  },
};

export const UNAUTHORIZED_EVENT = 'dk:unauthorized';

async function request(method, url, body, { staff = false } = {}) {
  const headers = {};
  const isFile = typeof Blob !== 'undefined' && body instanceof Blob;

  if (isFile) headers['Content-Type'] = body.type;
  else if (body !== undefined) headers['Content-Type'] = 'application/json';

  const token = tokenStore.get();
  if (staff && token) headers.Authorization = `Bearer ${token}`;

  let res;

  try {
    res = await fetch(`/api${url}`, {
      method,
      headers,
      body: isFile ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection.');
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error = new Error(data?.error?.message || 'Request failed');
    error.status = res.status;

    if (res.status === 401 && staff) {
      tokenStore.clear();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    throw error;
  }

  return data;
}

const get = (url, opts) => request('GET', url, undefined, opts);
const send = (method, url, body, opts) => request(method, url, body, opts);

export const api = {
  /* Guest APIs */
  menu: () => get('/menu'),

  reviews: () => get('/reviews'),
  createReview: (review) => send('POST', '/reviews', review),

  createContactMessage: (message) =>
    send('POST', '/messages', message),

  createOrder: (order) => send('POST', '/orders', order),
  trackOrders: (ids) => get(`/orders/track?ids=${ids.join(',')}`),
  cancelOrder: (id, table) =>
    send('POST', `/orders/${id}/cancel`, { table }),
  pendingCalls: (table) => get(`/calls/pending?table=${table}`),
  createCall: (table, type) => send('POST', '/calls', { table, type }),

  /* Staff APIs */
  login: (pin) => send('POST', '/auth/login', { pin }),
  me: () => get('/auth/me', { staff: true }),

  staff: {
    orders: () => get('/orders', { staff: true }),
    setStatus: (id, status) =>
      send('PATCH', `/orders/${id}/status`, { status }, { staff: true }),
    clearOrders: () => send('DELETE', '/orders', undefined, { staff: true }),

    calls: () => get('/calls', { staff: true }),
    doneCall: (id) =>
      send('PATCH', `/calls/${id}/done`, undefined, { staff: true }),

    overview: () => get('/admin/stats/overview', { staff: true }),
    settings: () => get('/admin/settings', { staff: true }),
    saveSettings: (settings) =>
      send('PUT', '/admin/settings', settings, { staff: true }),
    reset: () => send('POST', '/admin/reset', undefined, { staff: true }),

    createItem: (item) => send('POST', '/menu', item, { staff: true }),
    updateItem: (id, patch) =>
      send('PATCH', `/menu/${id}`, patch, { staff: true }),
    uploadPhoto: (id, blob) =>
      send('POST', `/menu/${id}/image`, blob, { staff: true }),
    deleteItem: (id) =>
      send('DELETE', `/menu/${id}`, undefined, { staff: true }),

    addCategory: (name) =>
      send('POST', '/categories', { name }, { staff: true }),
    deleteCategory: (name) =>
      send('DELETE', `/categories/${encodeURIComponent(name)}`, undefined, { staff: true }),

    /* Review management */
    reviews: () => get('/admin/reviews', { staff: true }),
    setReviewStatus: (id, status) =>
      send('PATCH', `/admin/reviews/${id}`, { status }, { staff: true }),
    deleteReview: (id) =>
      send('DELETE', `/admin/reviews/${id}`, undefined, { staff: true }),

    /* Contact message management */
    messages: () => get('/admin/messages', { staff: true }),
    markMessageRead: (id) =>
      send('PATCH', `/admin/messages/${id}/read`, undefined, { staff: true }),
    deleteMessage: (id) =>
      send('DELETE', `/admin/messages/${id}`, undefined, { staff: true }),
  },
};
