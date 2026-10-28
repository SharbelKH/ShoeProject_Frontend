import { useState } from 'react';
import { orderStatuses } from '../data/orders';

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const formatDate = (value) => dateFormat.format(new Date(`${value}T12:00:00`));

export default function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);
  const status = orderStatuses[order.status];
  // Calculate in cents to keep decimal EUR amounts exact.
  const total = order.items.reduce((sum, item) => sum + Math.round(item.shoe.price * 100) * item.quantity, 0) / 100;

  return (
    <article className="card order-card" aria-labelledby={`order-${order.id}`}>
      <div className="order-card-heading d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2">
          <h3 id={`order-${order.id}`}>Order #{order.id}</h3>
          <span className={`order-status ${order.status}`}>{status.label}</span>
        </div>
        <span className="order-date">{formatDate(order.placedOn)}</span>
      </div>
      <div className="order-items">
        {order.items.map(({ shoe, size, quantity }) => (
          <div className="order-item" key={`${shoe.id}-${shoe.color}-${size ?? ''}`}>
            <div className="order-thumbnail" style={{ backgroundColor: shoe.background }}>
              <img src={shoe.image} alt={`${shoe.color} ${shoe.name}`} width="96" height="64" />
            </div>
            <div className="order-item-description">
              <p className="shoe-brand">{shoe.brand}</p>
              <h4>{shoe.name}</h4>
              <p>{shoe.color}{size != null && <> <span aria-hidden="true">/</span> EU {size}</>} <span aria-hidden="true">/</span> Qty {quantity}</p>
            </div>
            <span className="order-item-price">{euro.format(shoe.price * quantity)}</span>
          </div>
        ))}
      </div>
      <div className="order-card-footer d-flex flex-wrap align-items-center justify-content-between gap-2">
        <p className="mb-0">Order total <strong>{euro.format(total)}</strong></p>
        <button className="order-details-button" type="button" aria-expanded={expanded}
          aria-controls={`details-${order.id}`} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Hide details' : 'View details'}<span aria-hidden="true">{expanded ? '−' : '+'}</span>
          <span className="visually-hidden"> for order {order.id}</span>
        </button>
      </div>
      <div id={`details-${order.id}`} className="order-details" hidden={!expanded}>
        <p className="order-detail-message">{status.description}</p>
        <dl className="order-detail-list">
          <div><dt>Order placed</dt><dd>{formatDate(order.placedOn)}</dd></div>
          <div><dt>Payment</dt><dd>{order.status === 'awaiting-payment' ? 'Not yet paid' : 'Received'}</dd></div>
          {order.status === 'awaiting-delivery' && <>
            <div><dt>Estimated delivery</dt><dd>{formatDate(order.estimatedDelivery)}</dd></div>
            <div><dt>Carrier</dt><dd>{order.carrier}</dd></div>
            <div><dt>Tracking reference</dt><dd>{order.trackingNumber}</dd></div>
          </>}
        </dl>
      </div>
    </article>
  );
}
