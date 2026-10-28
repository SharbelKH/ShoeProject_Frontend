import shoes from './shoes.js';

export const cartStorageKey = 'shoe-store-cart-v1';
export const maxCartQuantity = 99;
export const cartItemKey = ({ shoeId, color }) => `${shoeId}:${color}`;

function findProduct(shoeId, color) {
  const shoe = shoes.find((item) => item.id === shoeId);
  const variant = shoe?.variants.find((item) => item.color === color);
  return variant ? { shoe, variant } : null;
}

export function normalizeCart(value) {
  if (!Array.isArray(value)) return [];
  const items = new Map();
  for (const entry of value) {
    if (!entry || !findProduct(entry.shoeId, entry.color)
      || !Number.isInteger(entry.quantity) || entry.quantity < 0 || entry.quantity > maxCartQuantity) continue;
    const key = cartItemKey(entry);
    const quantity = Math.min(maxCartQuantity, (items.get(key)?.quantity ?? 0) + entry.quantity);
    const selected = quantity > 0 && (entry.selected === true || items.get(key)?.selected === true);
    items.set(key, { shoeId: entry.shoeId, color: entry.color, quantity, selected });
  }
  return [...items.values()];
}

export function readCart() {
  try {
    return normalizeCart(JSON.parse(localStorage.getItem(cartStorageKey)));
  } catch {
    return [];
  }
}

export function addCartItem(entries, item) {
  if (!findProduct(item.shoeId, item.color) || !Number.isInteger(item.quantity)
    || item.quantity < 1 || item.quantity > maxCartQuantity) {
    return { ok: false, message: 'Choose a valid color and quantity.' };
  }
  const key = cartItemKey(item);
  const existing = entries.find((entry) => cartItemKey(entry) === key);
  if ((existing?.quantity ?? 0) + item.quantity > maxCartQuantity) {
    return { ok: false, message: `Your cart can hold up to ${maxCartQuantity} pairs of this color. You already have ${existing.quantity}.` };
  }
  const next = existing
    ? entries.map((entry) => cartItemKey(entry) === key ? { ...entry, quantity: entry.quantity + item.quantity } : entry)
    : [...entries, { shoeId: item.shoeId, color: item.color, quantity: item.quantity, selected: false }];
  return { ok: true, entries: next, message: `${item.quantity} ${item.quantity === 1 ? 'pair' : 'pairs'} added to your cart.` };
}

export function changeCartQuantity(entries, key, quantity) {
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > maxCartQuantity) return entries;
  return entries.map((entry) => cartItemKey(entry) === key
    ? { ...entry, quantity, selected: quantity > 0 && entry.selected === true } : entry);
}

export function removeCartItem(entries, key) {
  return entries.filter((entry) => cartItemKey(entry) !== key);
}

export function selectCartItem(entries, key, selected) {
  return entries.map((entry) => cartItemKey(entry) === key
    ? { ...entry, selected: selected === true && entry.quantity > 0 } : entry);
}

export function selectAllCartItems(entries, selected) {
  return entries.map((entry) => ({ ...entry, selected: selected === true && entry.quantity > 0 }));
}

export function changeCartColor(entries, key, color) {
  const source = entries.find((entry) => cartItemKey(entry) === key);
  if (!source || !findProduct(source.shoeId, color)) return { ok: false, message: 'Choose a valid color.' };
  const targetKey = cartItemKey({ shoeId: source.shoeId, color });
  if (targetKey === key) return { ok: true, entries, message: 'Color updated.' };
  const target = entries.find((entry) => cartItemKey(entry) === targetKey);
  const quantity = source.quantity + (target?.quantity ?? 0);
  if (quantity > maxCartQuantity) return { ok: false, message: `Combining these colors would exceed ${maxCartQuantity} pairs. Reduce the quantity first.` };
  if (!target) return {
    ok: true, entries: entries.map((entry) => cartItemKey(entry) === key ? { ...entry, color } : entry), message: 'Color updated.',
  };
  return {
    ok: true,
    entries: entries.filter((entry) => cartItemKey(entry) !== key).map((entry) => cartItemKey(entry) === targetKey
      ? { ...entry, quantity, selected: quantity > 0 && (source.selected === true || entry.selected === true) } : entry),
    message: 'Matching shoe colors have been combined in your cart.',
  };
}

export function getCartItems(entries) {
  return entries.flatMap((entry) => {
    const product = findProduct(entry.shoeId, entry.color);
    if (!product) return [];
    // Always use the current catalogue price, never a price from browser storage.
    const unitPriceCents = Math.round(product.shoe.price * 100);
    return [{ ...entry, ...product, key: cartItemKey(entry), unitPriceCents, totalCents: unitPriceCents * entry.quantity }];
  });
}
