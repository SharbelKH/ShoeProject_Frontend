import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { addCartItem, cartStorageKey, changeCartColor, changeCartQuantity, getCartItems, readCart, removeCartItem, selectAllCartItems, selectCartItem } from '../data/cart';
import { placeCartOrder } from '../data/orderHistory';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [entries, setEntries] = useState(readCart);
  const [storageError, setStorageError] = useState('');
  const currentEntries = useRef(entries);

  useEffect(() => {
    function synchronize(event) {
      if (event.key !== cartStorageKey && event.key !== null) return;
      const next = readCart();
      currentEntries.current = next;
      setEntries(next);
    }
    window.addEventListener('storage', synchronize);
    return () => window.removeEventListener('storage', synchronize);
  }, []);

  function saveEntries(next) {
    currentEntries.current = next;
    setEntries(next);
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(next));
      setStorageError('');
    } catch {
      setStorageError('Your cart is available for this visit, but could not be saved. Allow browser storage to keep it after refreshing.');
    }
  }

  function addItem(shoeId, color, quantity) {
    const result = addCartItem(currentEntries.current, { shoeId, color, quantity });
    if (result.ok) saveEntries(result.entries);
    return { ok: result.ok, message: result.message };
  }

  function updateQuantity(key, quantity) {
    saveEntries(changeCartQuantity(currentEntries.current, key, quantity));
  }

  function removeItem(key) {
    saveEntries(removeCartItem(currentEntries.current, key));
  }

  function selectItem(key, selected) {
    saveEntries(selectCartItem(currentEntries.current, key, selected));
  }

  function selectAll(selected) {
    saveEntries(selectAllCartItems(currentEntries.current, selected));
  }

  function updateColor(key, color) {
    const result = changeCartColor(currentEntries.current, key, color);
    if (result.ok) saveEntries(result.entries);
    return { ok: result.ok, message: result.message };
  }

  function placeOrder() {
    const result = placeCartOrder(currentEntries.current);
    if (result.ok) {
      currentEntries.current = result.entries;
      setEntries(result.entries);
      setStorageError('');
    }
    return result;
  }

  const items = getCartItems(entries);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalCents = items.reduce((sum, item) => sum + item.totalCents, 0);
  const selectedItems = items.filter((item) => item.selected && item.quantity > 0);
  const selectedItemCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const selectedTotalCents = selectedItems.reduce((sum, item) => sum + item.totalCents, 0);

  return (
    <CartContext.Provider value={{ items, itemCount, totalCents, addItem, updateQuantity, removeItem, storageError,
      selectedItems, selectedItemCount, selectedTotalCents, selectItem, selectAll, updateColor, placeOrder }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider.');
  return context;
}

export function CartStorageNotice() {
  const { storageError } = useCart();
  return storageError ? <div className="alert alert-warning" role="alert">{storageError}</div> : null;
}
