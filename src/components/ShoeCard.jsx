import { useState } from 'react';
import { Link } from 'react-router-dom';
import QuantityControl from './QuantityControl';
import { useCart } from '../context/CartContext';

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

export default function ShoeCard({ shoe, selection = {}, onSelectionChange }) {
  const { addItem } = useCart();
  const [feedback, setFeedback] = useState(null);
  const variant = shoe.variants.find((item) => item.color === selection.color) || shoe.variants[0];
  const quantity = selection.quantity ?? 0;

  function changeSelection(changes) {
    setFeedback(null);
    onSelectionChange(changes);
  }

  return (
    <article className="card shoe-card h-100" aria-labelledby={`shoe-${shoe.id}`}>
      <div className="shoe-image-wrap" style={{ backgroundColor: variant.background }}>
        <span className="shoe-category">{shoe.category}</span>
        <img className="card-img-top shoe-image" src={variant.image}
          alt={`${variant.color} ${shoe.name} — illustrative side view`} width="480" height="300" loading="lazy" />
      </div>
      <div className="card-body">
        <p className="shoe-brand">{shoe.brand}</p>
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h3 id={`shoe-${shoe.id}`} className="card-title">{shoe.name}</h3>
          <p className="shoe-price">{euro.format(shoe.price)}</p>
        </div>
        <div className="shoe-options">
          <div className="shoe-color-choice">
            <label className="shoe-option-label" htmlFor={`shoe-color-${shoe.id}`}>
              <span className="color-swatch" style={{ backgroundColor: variant.swatch }} aria-hidden="true" />Color
              <span className="visually-hidden"> for {shoe.name}</span>
            </label>
            <select id={`shoe-color-${shoe.id}`} className="form-select shoe-color-select" value={variant.color}
              onChange={(event) => changeSelection({ color: event.target.value })}>
              {shoe.variants.map((item) => <option key={item.color} value={item.color}>{item.color}</option>)}
            </select>
          </div>
          <div>
            <span className="shoe-option-label" id={`shoe-quantity-label-${shoe.id}`}>Quantity</span>
            <QuantityControl name={shoe.name} quantity={quantity} labelId={`shoe-quantity-label-${shoe.id}`}
              onChange={(value) => changeSelection({ quantity: value })} />
          </div>
        </div>
        {quantity >= 1 && <button type="button" className="btn hero-button shoe-add-to-cart"
          onClick={() => setFeedback(addItem(shoe.id, variant.color, quantity))}>
          Add to cart <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> for {shoe.name} in {variant.color}</span>
        </button>}
        {feedback && <p className={`shoe-cart-feedback ${feedback.ok ? '' : 'has-error'}`} role={feedback.ok ? 'status' : 'alert'}>
          {feedback.message}{feedback.ok && <> <Link to="/cart">View cart</Link></>}
        </p>}
      </div>
    </article>
  );
}
