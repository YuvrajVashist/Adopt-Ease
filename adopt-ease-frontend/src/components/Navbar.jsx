import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorMessage } from './Status.jsx';
import { getErrorMessage } from '../services/api.js';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  async function handleLogout() {
    setLogoutError('');
    setLoggingOut(true);
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (error) {
      setLogoutError(getErrorMessage(error));
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo" aria-label="AdoptEase home">
        <span aria-hidden="true">🐾</span> Adopt-Ease
      </Link>

      <nav aria-label="Main navigation">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/listings">Animal Listings</NavLink>

        {!loading && user && (
          <>
            <NavLink to="/listings/new">List a Pet</NavLink>
            <NavLink to="/profile">Profile</NavLink>
            <button className="secondary-btn nav-button" type="button" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? 'Logging out…' : 'Logout'}
            </button>
          </>
        )}

        {!loading && !user && (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink className="primary-btn nav-cta" to="/register">Sign Up</NavLink>
          </>
        )}
      </nav>
      <ErrorMessage message={logoutError} />
    </header>
  );
}
