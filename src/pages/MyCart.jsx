import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import QuantityControl from '../components/QuantityControl';
import { useCart } from '../context/CartContext';

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

export default function MyCart() {
  const { items, selectedItems, selectedItemCount, selectedTotalCents, updateQuantity, removeItem, selectItem, selectAll, updateColor } = useCart();
  const [feedback, setFeedback] = useState(null);
  const selectAllInput = useRef(null);
  const navigate = useNavigate();
  const eligibleCount = items.filter((item) => item.quantity > 0).length;
  const allSelected = eligibleCount > 0 && selectedItems.length === eligibleCount;

  useEffect(() => {
    if (selectAllInput.current) selectAllInput.current.indeterminate = selectedItems.length > 0 && !allSelected;
  }, [selectedItems.length, allSelected, items.length]);

  function changeQuantity(item, quantity) {
    updateQuantity(item.key, quantity);
    setFeedback({ ok: true, message: 'Cart updated.' });
  }

  function remove(item) {
    removeItem(item.key);
    setFeedback({ ok: true, message: `${item.shoe.name} in ${item.color} removed from your cart.` });
  }

  function chooseColor(item, color) {
    setFeedback(updateColor(item.key, color));
  }

  return (
    <div className="profile-page cart-page">
      <header className="profile-page-heading d-flex flex-wrap align-items-end justify-content-between gap-3">
        <h1>My cart<span className="heading-dot">.</span></h1>
        <Link className="profile-back-link" to="/shoes">Continue browsing <span aria-hidden="true">↗</span></Link>
      </header>
      {feedback && <p className={`cart-feedback ${feedback.ok ? '' : 'has-error'}`} role={feedback.ok ? 'status' : 'alert'}>{feedback.message}</p>}
      {items.length === 0 ? (
        <section className="cart-empty" aria-labelledby="empty-cart-title">
          <div className="cart-empty-icon" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M3 3h2l2.4 12h11L21 7H6" /><circle cx="9" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>
          </div>
          <h2 id="empty-cart-title">Your cart is empty</h2>
          <p>Find a pair you like and add it here.</p>
          <Link className="btn hero-button" to="/shoes">Browse shoes <span aria-hidden="true">↗</span></Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section aria-labelledby="cart-items-title">
            <div className="cart-list-heading">
              <h2 id="cart-items-title">Your selection</h2>
              <label className="cart-select-all">
                <input ref={selectAllInput} className="form-check-input" type="checkbox" checked={allSelected} disabled={eligibleCount === 0}
                  onChange={(event) => { selectAll(event.target.checked); setFeedback(null); }} />Select all
              </label>
            </div>
            <div className="cart-item-list">
              {items.map((item) => (
                <article className={`card cart-item ${item.selected ? 'is-selected' : ''} ${item.quantity === 0 ? 'is-zero' : ''}`} key={item.key} aria-label={`${item.shoe.name} in ${item.color}`}>
                  <input className="form-check-input cart-item-select" type="checkbox" checked={item.selected === true} disabled={item.quantity === 0}
                    aria-label={`Select ${item.shoe.name} in ${item.color}`}
                    onChange={(event) => { selectItem(item.key, event.target.checked); setFeedback(null); }} />
                  <div className="cart-item-image" style={{ backgroundColor: item.variant.background }}>
                    <img src={item.variant.image} alt={`${item.color} ${item.shoe.name}`} width="160" height="120" />
                  </div>
                  <div className="cart-item-content">
                    <p className="shoe-brand">{item.shoe.brand} / {item.shoe.category}</p>
                    <h3>{item.shoe.name}</h3>
                    <label className="cart-item-color" htmlFor={`cart-color-${item.key}`}>
                      <span className="color-swatch" style={{ backgroundColor: item.variant.swatch }} aria-hidden="true" />Color
                      <span className="visually-hidden"> for {item.shoe.name} in {item.color}</span>
                    </label>
                    <select id={`cart-color-${item.key}`} className="form-select shoe-color-select cart-color-select" value={item.color}
                      onChange={(event) => chooseColor(item, event.target.value)}>
                      {item.shoe.variants.map((variant) => <option value={variant.color} key={variant.color}>{variant.color}</option>)}
                    </select>
                    <p className="cart-unit-price">{euro.format(item.unitPriceCents / 100)} per pair</p>
                    <div className="cart-item-actions">
                      <QuantityControl name={`${item.shoe.name} in ${item.color}`} quantity={item.quantity}
                        onChange={(quantity) => changeQuantity(item, quantity)} />
                      <button className="cart-remove" type="button" aria-label={`Remove ${item.shoe.name} in ${item.color}`} onClick={() => remove(item)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" /></svg>Remove
                      </button>
                    </div>
                  </div>
                  <p className="cart-line-total" aria-label={`Line total ${euro.format(item.totalCents / 100)}`}>
                    <span>Subtotal</span><strong>{euro.format(item.totalCents / 100)}</strong>
                  </p>
                </article>
              ))}
            </div>
          </section>
          <aside className="card cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">Cart summary</h2>
            <dl className="cart-summary-details">
              <div><dt>Selected products</dt><dd>{selectedItems.length}</dd></div>
              <div><dt>Quantity</dt><dd>{selectedItemCount} {selectedItemCount === 1 ? 'pair' : 'pairs'}</dd></div>
              <div className="cart-summary-total"><dt>Total</dt><dd>{euro.format(selectedTotalCents / 100)}</dd></div>
            </dl>
            <button className="btn hero-button cart-buy-button" type="button" disabled={selectedItems.length === 0} onClick={() => navigate('/checkout')}>Buy selected <span aria-hidden="true">↗</span></button>
            <Link className="cart-continue-link" to="/shoes">Continue shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
