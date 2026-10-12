export default function ShoeCard({ shoe }) {
  return (
    <div className="card h-100">
      <div className="card-body">
        <h2 className="card-title h5">{shoe.name}</h2>
        <p className="fw-bold text-primary">€{shoe.price.toFixed(2)}</p>
        <p className="mb-2"><strong>Color:</strong> {shoe.color}</p>
        <p className="mb-2"><strong>Brand:</strong> {shoe.brand}</p>
        <p className="mb-0"><strong>Category:</strong> {shoe.category}</p>
      </div>
    </div>
  );
}
