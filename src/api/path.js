export function encodeId(id) {
  if (!['string', 'number'].includes(typeof id) || !String(id).trim() || ['.', '..'].includes(String(id))
    || (typeof id === 'number' && !Number.isFinite(id))) throw new TypeError('A valid resource ID is required.');
  return encodeURIComponent(String(id));
}
