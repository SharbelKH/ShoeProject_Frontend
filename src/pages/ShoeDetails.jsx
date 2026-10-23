
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

export default function ShoeDetails() {
    const { id } = useParams();

    const [shoe, setShoe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);

    const canAddToCart =
        selectedColor !== '' &&
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        quantity <= (shoe?.stock ?? 0);

    useEffect(() => {
        async function loadShoe() {
            setLoading(true);
            setError('');
            setShoe(null);
            setSelectedColor('');
            setQuantity(1);

            try {
                const response = await fetch('/api/shoes');

                if (!response.ok) {
                    throw new Error('Failed to load shoes');
                }

                const shoes = await response.json();

                const selectedShoe = shoes.find(
                    (item) => String(item.id) === id
                );

                if (!selectedShoe) {
                    throw new Error('Shoe not found');
                }

                setShoe(selectedShoe);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadShoe();
    }, [id]);

    if (loading) {
        return <p>Loading shoe...</p>;
    }

    if (error) {
        return (
            <div className="container">
                <p className="text-danger">{error}</p>
                <Link to="/shoes">Back to shopping</Link>
            </div>
        );
    }

    if (!shoe) {
        return <p>Shoe not found.</p>;
    }

    return (
        <div className="container">
            <Link
                to="/shoes"
                className="btn btn-outline-secondary mb-4"
            >
                Back to shopping
            </Link>

            <h1>{shoe.name}</h1>

            <h2 className="text-primary">
                €{Number(shoe.price).toFixed(2)}
            </h2>

            <hr />

            <p>
                <strong>Brand:</strong> {shoe.brand}
            </p>

            <p>
                <strong>Category:</strong> {shoe.category}
            </p>

            <p>
                <strong>Available colors:</strong>{' '}
                {shoe.colors?.join(', ') || 'Not specified'}
            </p>

            <p>
                <strong>Availability:</strong>{' '}
                {shoe.stock > 0
                    ? `${shoe.stock} in stock`
                    : 'Out of stock'}
            </p>

            <div className="mb-3">
                <label
                    htmlFor="shoe-color"
                    className="form-label"
                >
                    Choose color
                </label>

                <select
                    id="shoe-color"
                    className="form-select"
                    value={selectedColor}
                    onChange={(event) =>
                        setSelectedColor(event.target.value)
                    }
                    disabled={shoe.stock <= 0}
                >
                    <option value="">Select a color</option>

                    {shoe.colors?.map((color) => (
                        <option key={color} value={color}>
                            {color}
                        </option>
                    ))}
                </select>
            </div>

            <div className="mb-3">
                <label
                    htmlFor="shoe-quantity"
                    className="form-label"
                >
                    Quantity
                </label>

                <input
                    id="shoe-quantity"
                    type="number"
                    className="form-control"
                    min="1"
                    max={shoe.stock}
                    step="1"
                    value={quantity}
                    disabled={shoe.stock <= 0}
                    onChange={(event) =>
                        setQuantity(Number(event.target.value))
                    }
                />
            </div>

            <button
                className="btn btn-primary mt-3"
                disabled={!canAddToCart}
            >
                Add to Cart
            </button>
        </div>
    );
}
