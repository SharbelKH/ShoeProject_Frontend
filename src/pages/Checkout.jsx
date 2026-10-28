import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

export default function Checkout() {
  const { selectedItems, selectedItemCount, selectedTotalCents, placeOrder } = useCart();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function confirmOrder() {
    if (submitting) return;
    setSubmitting(true);
    const result = placeOrder();
    if (result.ok) navigate('/profile/orders', { state: { placedOrderId: result.order.id } });
    else {
      setError(result.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="profile-page cart-page">
      <header className="profile-page-heading d-flex flex-wrap align-items-end justify-content-between gap-3">
        <h1>Checkout<span className="heading-dot">.</span></h1>
        <Link className="profile-back-link" to="/cart">Back to cart <span aria-hidden="true">↗</span></Link>
      </header>
      {error && <p className="cart-feedback has-error" role="alert">{error}</p>}
      {selectedItems.length === 0 ? (
        <section className="cart-empty" aria-labelledby="no-selection-title">
          <h2 id="no-selection-title">No items selected</h2>
          <p>Select the products you would like to purchase.</p>
          <Link className="btn hero-button" to="/cart">Return to cart</Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section aria-labelledby="checkout-items-title">
            <div className="cart-list-heading"><h2 id="checkout-items-title">Selected items</h2></div>
            <div className="cart-item-list">
              {selectedItems.map((item) => (
                <article className="card checkout-item" key={item.key} aria-label={`${item.shoe.name} in ${item.color}`}>
                  <div className="cart-item-image" style={{ backgroundColor: item.variant.background }}>
                    <img src={item.variant.image} alt={`${item.color} ${item.shoe.name}`} width="160" height="120" />
                  </div>
                  <div className="cart-item-content">
                    <p className="shoe-brand">{item.shoe.brand}</p>
                    <h3>{item.shoe.name}</h3>
                    <p className="cart-item-color"><span className="color-swatch" style={{ backgroundColor: item.variant.swatch }} aria-hidden="true" />{item.color}</p>
                    <p className="cart-unit-price">{item.quantity} × {euro.format(item.unitPriceCents / 100)}</p>
                  </div>
                  <p className="cart-line-total"><span>Subtotal</span><strong>{euro.format(item.totalCents / 100)}</strong></p>
                </article>
              ))}
            </div>
          </section>
          <aside className="card cart-summary" aria-labelledby="order-summary-title">
            <h2 id="order-summary-title">Order summary</h2>
            <dl className="cart-summary-details">
              <div><dt>Products</dt><dd>{selectedItems.length}</dd></div>
              <div><dt>Quantity</dt><dd>{selectedItemCount} {selectedItemCount === 1 ? 'pair' : 'pairs'}</dd></div>
              <div className="cart-summary-total"><dt>Total</dt><dd>{euro.format(selectedTotalCents / 100)}</dd></div>
            </dl>
            <button className="btn hero-button cart-buy-button" type="button" disabled={submitting} onClick={confirmOrder}>{submitting ? 'Placing order…' : 'Place order'}<span aria-hidden="true">↗</span></button>
          </aside>
        </div>
      )}
    </div>
  );
}
