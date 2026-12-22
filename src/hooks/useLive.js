import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribe } from '../lib/events.js';

/**
 * Load data and keep it fresh.
 *
 *   const { data, error, loading, reload } = useLive(api.menu, ['menu']);
 *
 * It re-loads whenever the server reports a change on one of `topics`.
 * Pass `enabled: false` to pause (for example before a login).
 */
export function useLive(fetcher, topics, { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: enabled });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const alive = useRef(true);

  const reload = useCallback(async () => {
    try {
      const data = await fetcherRef.current();
      if (alive.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (alive.current) setState((s) => ({ ...s, error, loading: false }));
    }
  }, []);

  const key = topics.join(',');
  useEffect(() => {
    alive.current = true;
    if (!enabled) return undefined;
    reload();
    const unsubscribe = subscribe(topics, reload);
    return () => {
      alive.current = false;
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, key, reload]);

  return { ...state, reload };
}
