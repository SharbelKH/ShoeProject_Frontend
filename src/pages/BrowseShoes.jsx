import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import ShoeCard from '../components/ShoeCard';
import ShoeShowcase from '../components/ShoeShowcase';
import shoes from '../data/shoes';

const categories = ['All shoes', ...new Set(shoes.map((shoe) => shoe.category))];
const brands = [...new Set(shoes.map((shoe) => shoe.brand))];

export default function BrowseShoes() {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All shoes');
  const [brand, setBrand] = useState('All brands');
  const [sort, setSort] = useState('featured');
  const [selections, setSelections] = useState({});
  const search = query.trim().toLowerCase();
  const visibleShoes = shoes.filter((shoe) => (
    (category === 'All shoes' || shoe.category === category)
    && (brand === 'All brands' || shoe.brand === brand)
    && [shoe.name, shoe.brand, shoe.category, ...shoe.variants.map((variant) => variant.color)]
      .some((value) => value.toLowerCase().includes(search))
  ));
  if (sort === 'price-asc') visibleShoes.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') visibleShoes.sort((a, b) => b.price - a.price);
  if (sort === 'name') visibleShoes.sort((a, b) => a.name.localeCompare(b.name));
  const hasFilters = search || category !== 'All shoes' || brand !== 'All brands';

  function clearFilters() {
    setQuery('');
    setCategory('All shoes');
    setBrand('All brands');
  }

  function updateSelection(shoeId, changes) {
    setSelections((current) => ({
      ...current,
      [shoeId]: { ...current[shoeId], ...changes },
    }));
  }

  return (
    <>
      {location.state?.loginMessage && (
        <div className="alert alert-success" role="status">Welcome to Shoe Store!</div>
      )}
      <section className="collection-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span className="small-dot" /> THE EVERYDAY COLLECTION</p>
          <h1 id="hero-title">Good shoes.<br /><span>Great days.</span></h1>
          <p className="hero-description">For the daily commute, the long way home,<br className="d-none d-md-inline" /> and everything in between. Find your next pair.</p>
          <a className="btn hero-button" href="#collection">Explore the collection <span aria-hidden="true">↗</span></a>
        </div>
        <ShoeShowcase />
      </section>

      <section id="collection" className="collection" aria-labelledby="collection-title">
        <div className="collection-heading d-flex flex-wrap align-items-end justify-content-between gap-3">
          <div>
            <p className="eyebrow text-secondary mb-2">FIND YOUR STRIDE</p>
            <h2 id="collection-title">Browse shoes<span className="heading-dot">.</span></h2>
          </div>
          <div className="search-wrap">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
            <label htmlFor="shoe-search" className="visually-hidden">Search shoes by name, brand, color or category</label>
            <input id="shoe-search" className="form-control" type="search" placeholder="Search for your next pair…" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </div>

        <div className="category-filters d-flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {categories.map((item) => (
            <button key={item} type="button" className={`btn category-button ${category === item ? 'selected' : ''}`}
              aria-pressed={category === item} onClick={() => setCategory(item)}>
              {item}{' '}{item === 'All shoes' && <span className="category-count">{shoes.length}</span>}
            </button>
          ))}
        </div>

        <div className="catalog-toolbar d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            {hasFilters && <button className="clear-filters" type="button" onClick={clearFilters}>Clear filters</button>}
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <label className="visually-hidden" htmlFor="brand-filter">Filter by brand</label>
            <select id="brand-filter" className="form-select catalog-select" value={brand} onChange={(event) => setBrand(event.target.value)}>
              <option>All brands</option>
              {brands.map((item) => <option key={item}>{item}</option>)}
            </select>
            <div className="d-flex align-items-center gap-2">
              <label className="sort-label" htmlFor="shoe-sort">Sort by:</label>
              <select id="shoe-sort" className="form-select catalog-select" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name: A–Z</option>
              </select>
            </div>
          </div>
        </div>

        {visibleShoes.length > 0 ? (
          <div className="row g-4">
            {visibleShoes.map((shoe) => (
              <div className="col-12 col-sm-6 col-lg-4" key={shoe.id}>
                <ShoeCard shoe={shoe} selection={{
                  color: search ? shoe.variants.find((variant) => variant.color.toLowerCase().includes(search))?.color : undefined,
                  ...selections[shoe.id],
                }}
                  onSelectionChange={(changes) => updateSelection(shoe.id, changes)} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state text-center">
            <span className="empty-symbol" aria-hidden="true">↗</span>
            <h3>No pairs found</h3>
            <p>Try another search or clear your filters to see the collection.</p>
            <button className="btn hero-button" type="button" onClick={clearFilters}>Show all shoes</button>
          </div>
        )}
      </section>
    </>
  );
}
