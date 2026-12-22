import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PAY_METHODS } from '../lib/format.js';

const CartContext = createContext(null);
const MINE_KEY = 'dk.mine';

function readMine() {
  try {
    const list = JSON.parse(localStorage.getItem(MINE_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** The guest's table, cart and the orders they placed from this browser. */
export function CartProvider({ children }) {
  const [table, setTable] = useState(1);
  const [cart, setCart] = useState({}); // dish id -> quantity
  const [note, setNote] = useState('');
  const [pay, setPay] = useState(PAY_METHODS[0]);
  const [mine, setMine] = useState(readMine);

  useEffect(() => {
    try {
      localStorage.setItem(MINE_KEY, JSON.stringify(mine));
    } catch {
      /* storage unavailable */
    }
  }, [mine]);

  const setQty = useCallback((id, qty) => {
    setCart((current) => {
      const next = { ...current };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(qty, 50);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setCart({});
    setNote('');
  }, []);

  const addMine = useCallback((id) => setMine((list) => [id, ...list].slice(0, 30)), []);

  const value = useMemo(
    () => ({ table, setTable, cart, setQty, clear, note, setNote, pay, setPay, mine, addMine }),
    [table, cart, setQty, clear, note, pay, mine, addMine],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
