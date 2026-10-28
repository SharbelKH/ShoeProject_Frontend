import ShoeCard from '../components/ShoeCard';
import shoes from '../data/shoes';

export default function BrowseShoes() {

  return (
    <>
      <h1 className="mb-2">Browse Shoes</h1>
      <p className="text-muted mb-4">Explore our sample shoe collection. All prices are in EUR.</p>
      <div className="row g-4">
        {shoes.map((shoe) => (
          <div className="col-12 col-sm-6 col-lg-4" key={shoe.id}>
            <ShoeCard shoe={shoe} />
          </div>
        ))}
      </div>
    </>
  );
}
