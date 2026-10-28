import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import OrderCard from '../components/OrderCard';
import { orderStatuses } from '../data/orders';
import { getOrders } from '../data/orderHistory';

const orderFilters = [{ value: 'all', label: 'All orders' },
  ...Object.entries(orderStatuses).map(([value, { label }]) => ({ value, label }))];

export default function MyOrders() {
  const [orders] = useState(getOrders);
  const location = useLocation();
  const [orderFilter, setOrderFilter] = useState('all');
  const visibleOrders = orders.filter((order) => orderFilter === 'all' || order.status === orderFilter);

  return (
    <div className="profile-page orders-page">
      <header className="profile-page-heading d-flex flex-wrap align-items-end justify-content-between gap-3">
        <div><h1>My orders<span className="heading-dot">.</span></h1></div>
        <Link className="profile-back-link" to="/profile"><span aria-hidden="true">←</span> Back to profile</Link>
      </header>
      {location.state?.placedOrderId && <p className="cart-feedback" role="status">Order #{location.state.placedOrderId} placed. Awaiting payment.</p>}
      <section aria-label="Your orders">
        <div className="order-filters d-flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
          {orderFilters.map(({ value, label }) => (
            <button className={`btn category-button ${orderFilter === value ? 'selected' : ''}`} type="button" key={value}
              aria-pressed={orderFilter === value} onClick={() => setOrderFilter(value)}>
              {label} <span className="order-filter-count">{orders.filter((order) => value === 'all' || order.status === value).length}</span>
            </button>
          ))}
        </div>
        <p className="order-results" role="status" aria-live="polite">Showing {visibleOrders.length} {visibleOrders.length === 1 ? 'order' : 'orders'}</p>
        <div className="order-list">{visibleOrders.map((order) => <OrderCard key={order.id} order={order} />)}</div>
      </section>
    </div>
  );
}
