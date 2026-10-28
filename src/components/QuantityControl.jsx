export default function QuantityControl({ name, quantity, onChange, labelId }) {
  return (
    <div className="shoe-quantity" role="group" aria-label={`Quantity for ${name}`}>
      <button type="button" aria-label={`Decrease quantity for ${name}`} disabled={quantity <= 0}
        onClick={() => onChange(Math.max(0, quantity - 1))}>−</button>
      <output aria-labelledby={labelId} aria-label={labelId ? undefined : `Quantity for ${name}`} aria-live="polite">{quantity}</output>
      <button type="button" aria-label={`Increase quantity for ${name}`} disabled={quantity >= 99}
        onClick={() => onChange(Math.min(99, quantity + 1))}>+</button>
    </div>
  );
}
