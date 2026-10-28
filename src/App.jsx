import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import BrowseShoes from './pages/BrowseShoes';
import UserProfile from './pages/UserProfile';
import MyOrders from './pages/MyOrders';
import MyCart from './pages/MyCart';
import Checkout from './pages/Checkout';
import { CartProvider, CartStorageNotice } from './context/CartContext';

export default function App() {
  return (
    <CartProvider>
      <Navbar />
      <main id="main-content" className="container page-container">
        <CartStorageNotice />
        <Routes>
          <Route path="/" element={<Navigate to="/shoes" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/shoes" element={<BrowseShoes />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/profile/orders" element={<MyOrders />} />
          <Route path="/cart" element={<MyCart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="*" element={<Navigate to="/shoes" replace />} />
        </Routes>
      </main>
      <footer className="store-footer">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span>Shoe Store / A good day starts here.</span>
        </div>
      </footer>
    </CartProvider>
  );
}
