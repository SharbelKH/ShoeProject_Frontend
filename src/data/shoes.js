// Fictional products. Prices are numeric amounts in EUR.
// Each color has its own local preview image and matching card background.
const shoes = [
  {
    id: 1, name: 'Everyday Sneakers', price: 59.99, brand: 'StepUp', category: 'Casual',
    variants: [
      { color: 'White', image: '/shoes/everyday.svg', background: '#eff1eb', swatch: '#faf9f4' },
      { color: 'Black', image: '/shoes/everyday-black.svg', background: '#e9ece8', swatch: '#3b423d' },
      { color: 'Beige', image: '/shoes/everyday-beige.svg', background: '#f2eee6', swatch: '#c8b492' },
    ],
  },
  {
    id: 2, name: 'Sprint Runners', price: 89.99, brand: 'MoveFit', category: 'Running',
    variants: [
      { color: 'Blue', image: '/shoes/sprint.svg', background: '#edf1f5', swatch: '#557baf' },
      { color: 'Green', image: '/shoes/sprint-green.svg', background: '#edf0e5', swatch: '#6c8053' },
      { color: 'White', image: '/shoes/sprint-white.svg', background: '#f0f1ec', swatch: '#f3f2e9' },
    ],
  },
  {
    id: 3, name: 'Classic Loafers', price: 74.50, brand: 'UrbanWalk', category: 'Formal',
    variants: [
      { color: 'Brown', image: '/shoes/classic.svg', background: '#f3eee8', swatch: '#8f6044' },
      { color: 'Black', image: '/shoes/classic-black.svg', background: '#eceeeb', swatch: '#363b39' },
      { color: 'Burgundy', image: '/shoes/classic-burgundy.svg', background: '#f3e9e9', swatch: '#79414b' },
    ],
  },
  {
    id: 4, name: 'Trail Boots', price: 109.99, brand: 'TrailWay', category: 'Outdoor',
    variants: [
      { color: 'Black', image: '/shoes/trail.svg', background: '#edeeea', swatch: '#393d39' },
      { color: 'Brown', image: '/shoes/trail-brown.svg', background: '#f1eae0', swatch: '#987452' },
      { color: 'Olive', image: '/shoes/trail-olive.svg', background: '#edf0e2', swatch: '#7b8150' },
    ],
  },
  {
    id: 5, name: 'Court Trainers', price: 79.99, brand: 'MoveFit', category: 'Sports',
    variants: [
      { color: 'Red', image: '/shoes/court.svg', background: '#f5eae6', swatch: '#b5514b' },
      { color: 'White', image: '/shoes/court-white.svg', background: '#f0f1ed', swatch: '#f9f7ee' },
      { color: 'Navy', image: '/shoes/court-navy.svg', background: '#e9edf3', swatch: '#344e73' },
    ],
  },
  {
    id: 6, name: 'Summer Sandals', price: 34.99, brand: 'StepUp', category: 'Casual',
    variants: [
      { color: 'Beige', image: '/shoes/summer.svg', background: '#f3f0e5', swatch: '#c5ab86' },
      { color: 'Black', image: '/shoes/summer-black.svg', background: '#eceee9', swatch: '#3c423a' },
      { color: 'Terracotta', image: '/shoes/summer-terracotta.svg', background: '#f5ebe2', swatch: '#b77155' },
    ],
  },
].map((shoe) => ({ ...shoe, ...shoe.variants[0] }));
// Keep the first color as the default for the collection banner and order cards.

export default shoes;
