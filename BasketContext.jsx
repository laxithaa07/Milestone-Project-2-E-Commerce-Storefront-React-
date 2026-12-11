import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const BasketContext = createContext(null);

export function BasketProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('novacart_basket')) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('novacart_basket', JSON.stringify(items));
  }, [items]);

  const addItem = product => setItems(current => {
    const existing = current.find(item => item.id === product.id);
    return existing
      ? current.map(item => item.id === product.id
          ? { ...item, quantity: item.quantity + 1 } : item)
      : [...current, { ...product, quantity: 1 }];
  });

  const setQuantity = (id, quantity) => {
    if (quantity < 1) return;
    setItems(current => current.map(item =>
      item.id === id ? { ...item, quantity } : item));
  };

  const removeItem = id => setItems(current => current.filter(item => item.id !== id));
  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) =>
    sum + item.price * item.quantity, 0), [items]);

  return <BasketContext.Provider value={{
    items, addItem, setQuantity, removeItem, itemCount, subtotal
  }}>{children}</BasketContext.Provider>;
}

export function useBasket() {
  const context = useContext(BasketContext);
  if (!context) throw new Error('useBasket must be used inside BasketProvider');
  return context;
}
