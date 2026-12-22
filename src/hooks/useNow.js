import { useEffect, useState } from 'react';

/** Returns the current time and updates it every `ms`, so "12 min ago" stays right. */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
