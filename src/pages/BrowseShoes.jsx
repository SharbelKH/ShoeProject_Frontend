
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ShoeCard from '../components/ShoeCard';

export default function BrowseShoes() {
    const location = useLocation();

    const [shoes, setShoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchShoes() {
            try {
                const response = await fetch('/api/shoes');

                if (!response.ok) {
                    throw new Error('Failed to fetch shoes');
                }

                const data = await response.json();
                setShoes(data);
            } catch (err) {
                setError('Could not load shoes. Please try again.');
            } finally {
                setLoading(false);
            }
        }

        fetchShoes();
    }, []);

    return (
        <>
            {location.state?.loginMessage && (
                <div className="alert alert-success" role="status">
                    {location.state.loginMessage}
                </div>
            )}

            <h1 className="mb-2">Browse Shoes</h1>
            <p className="text-muted mb-4">
                Explore our shoe collection. All prices are in EUR.
            </p>

            {loading && <p>Loading shoes...</p>}

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {!loading && !error && shoes.length === 0 && (
                <p>No shoes available.</p>
            )}

            {!loading && !error && (
                <div className="row g-4">
                    {shoes.map((shoe) => (
                        <div className="col-11 col-sm-6 col-lg-4" key={shoe.id}>
                            <ShoeCard shoe={shoe} />
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}
