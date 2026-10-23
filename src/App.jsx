import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import BrowseShoes from './pages/BrowseShoes';
import ShoeDetails from './pages/ShoeDetails';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/shoes" element={<BrowseShoes />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
            <Route path="/shoes/:id" element={<ShoeDetails />} />
        </Routes>
      </main>
    </>
  );
}
