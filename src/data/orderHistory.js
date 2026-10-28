import originalOrders from './orders.js';
import shoes from './shoes.js';
import { cartItemKey, cartStorageKey, getCartItems } from './cart.js';
import { localDateString } from './profile.js';

export const orderHistoryKey = 'shoe-store-order-history-v1';

function readHistory(storage) {
  try {
    const history = JSON.parse(storage.getItem(orderHistoryKey));
    if (!Array.isArray(history)) return [];
    return history.filter((order) => {
      if (!order || typeof order.id !== 'string' || !/^[A-Z0-9-]{1,64}$/.test(order.id)
        || order.status !== 'awaiting-payment' || typeof order.placedOn !== 'string'
        || !/^\d{4}-\d{2}-\d{2}$/.test(order.placedOn)) return false;
      const date = new Date(`${order.placedOn}T12:00:00`);
      if (Number.isNaN(date.getTime()) || localDateString(date) !== order.placedOn) return false;
      return Array.isArray(order.items) && order.items.length > 0 && order.items.every((item) => item
        && shoes.some((shoe) => shoe.id === item.shoeId && shoe.variants.some((variant) => variant.color === item.color))
        && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99
        && Number.isInteger(item.unitPriceCents) && item.unitPriceCents >= 0 && item.unitPriceCents <= 100_000_000);
    });
  } catch { return []; }
}

function displayOrder(order) {
  return {
    ...order,
    items: order.items.map((item) => {
      const shoe = shoes.find((product) => product.id === item.shoeId);
      const variant = shoe.variants.find((color) => color.color === item.color);
      return { shoe: { ...shoe, ...variant, price: item.unitPriceCents / 100 }, quantity: item.quantity };
    }),
  };
}

export function getOrders(storage) {
  try {
    return [...readHistory(storage ?? localStorage).map(displayOrder), ...originalOrders];
  } catch { return [...originalOrders]; }
}

export function placeCartOrder(entries, storage) {
  const selected = getCartItems(entries).filter((item) => item.selected && item.quantity > 0);
  if (selected.length === 0) return { ok: false, message: 'Select at least one item with a quantity above zero.' };
  const order = {
    id: `SS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    status: 'awaiting-payment', placedOn: localDateString(),
    items: selected.map((item) => ({ shoeId: item.shoeId, color: item.color, quantity: item.quantity, unitPriceCents: item.unitPriceCents })),
  };
  const purchasedKeys = new Set(selected.map((item) => item.key));
  const next = entries.filter((entry) => !purchasedKeys.has(cartItemKey(entry)));
  try {
    storage ??= localStorage;
    const previousHistory = storage.getItem(orderHistoryKey);
    const previousCart = storage.getItem(cartStorageKey);
    const history = readHistory(storage);
    try {
      storage.setItem(orderHistoryKey, JSON.stringify([order, ...history]));
      storage.setItem(cartStorageKey, JSON.stringify(next));
    } catch (error) {
      // Keep both the cart and order history unchanged when saving fails.
      try {
        if (previousHistory === null) storage.removeItem(orderHistoryKey);
        else storage.setItem(orderHistoryKey, previousHistory);
        if (previousCart === null) storage.removeItem(cartStorageKey);
        else storage.setItem(cartStorageKey, previousCart);
      } catch { /* Browser storage may be completely unavailable. */ }
      throw error;
    }
    return { ok: true, entries: next, order: displayOrder(order) };
  } catch {
    return { ok: false, message: 'Your order could not be saved. Your cart has not been changed. Please try again.' };
  }
}
