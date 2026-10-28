import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar navbar-dark bg-dark" aria-label="Main navigation">
      <div className="container flex-wrap gap-2">
        <Link className="navbar-brand" to="/shoes">Shoe Store</Link>
        <div className="navbar-nav flex-row gap-3">
          <NavLink className="nav-link" to="/login">Login</NavLink>
          <NavLink className="nav-link" to="/register">Register</NavLink>
          <NavLink className="nav-link" to="/account">Account</NavLink>
          <NavLink className="nav-link" to="/shoes">Browse Shoes</NavLink>
        </div>
      </div>
    </nav>
  );
}
