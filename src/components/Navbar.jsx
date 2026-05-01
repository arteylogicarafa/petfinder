import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="bottom-nav">
      <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
        <span className="icon">⚠️</span>
        <span>Alert</span>
      </Link>
      <Link to="/map" className={`nav-item ${location.pathname === '/map' ? 'active' : ''}`}>
        <span className="icon">🗺️</span>
        <span>Map</span>
      </Link>
      <Link to="/my-alerts" className={`nav-item ${location.pathname === '/my-alerts' ? 'active' : ''}`}>
        <span className="icon">🕒</span>
        <span>My alerts</span>
      </Link>
      <Link to="/advice" className={`nav-item ${location.pathname === '/advice' ? 'active' : ''}`}>
        <span className="icon">❓</span>
        <span>Advice</span>
      </Link>
      <Link to="/menu" className={`nav-item ${location.pathname === '/menu' ? 'active' : ''}`}>
        <span className="icon">⚙️</span>
        <span>Menu</span>
      </Link>
    </nav>
  );
}
