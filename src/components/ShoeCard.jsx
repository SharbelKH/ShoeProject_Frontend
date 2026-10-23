

import { Link } from 'react-router-dom';

export default function ShoeCard({ shoe }) {
    const inStock = shoe.stock > 0;

    return (
        <div className="card h-100">
            <div className="card-body">
                <h2 className="card-title h5">
                    <Link
                        to={`/shoes/${shoe.id}`}
                        className="text-decoration-none"
                    >
                        {shoe.name}
                    </Link>
                </h2>

                <p className="fw-bold text-primary">
                    €{Number(shoe.price).toFixed(2)}
                </p>

                <p><strong>Brand:</strong> {shoe.brand}</p>

                <p>
                    <strong>Colors:</strong>{' '}
                    {shoe.colors?.join(', ') || 'Not specified'}
                </p>

                <p><strong>Category:</strong> {shoe.category}</p>

                <p>
                    <strong>Availability:</strong>{' '}
                    <span className={inStock ? 'text-success' : 'text-danger'}>
            {inStock ? `${shoe.stock} in stock` : 'Out of stock'}
          </span>
                </p>
            </div>
        </div>
    );
}
