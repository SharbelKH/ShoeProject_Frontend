import shoes from './shoes.js';

// Fictional order snapshots for the profile example. No payment or shipping API.
const orders = [
  {
    id: 'SS-1048', status: 'awaiting-payment', placedOn: '2026-10-27',
    items: [{ shoe: shoes[0], size: 40, quantity: 1 }, { shoe: shoes[5], size: 39, quantity: 1 }],
  },
  {
    id: 'SS-1045', status: 'awaiting-delivery', placedOn: '2026-10-25',
    estimatedDelivery: '2026-10-30', carrier: 'ParcelWay', trackingNumber: 'SS-1045-EU',
    items: [{ shoe: shoes[1], size: 42, quantity: 1 }],
  },
  {
    id: 'SS-1042', status: 'awaiting-payment', placedOn: '2026-10-24',
    items: [{ shoe: shoes[2], size: 41, quantity: 1 }],
  },
  {
    id: 'SS-1039', status: 'awaiting-delivery', placedOn: '2026-10-23',
    estimatedDelivery: '2026-10-29', carrier: 'ParcelWay', trackingNumber: 'SS-1039-EU',
    items: [{ shoe: shoes[3], size: 43, quantity: 1 }],
  },
];

export const orderStatuses = {
  'awaiting-payment': { label: 'Awaiting payment', description: 'Payment has not been completed.' },
  'awaiting-delivery': { label: 'Awaiting delivery', description: 'Your parcel is on its way.' },
};

export default orders;
