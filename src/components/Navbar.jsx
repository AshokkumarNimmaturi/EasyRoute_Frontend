import React, { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaSignOutAlt, FaUser, FaTruck, FaBox, FaShieldAlt, FaLocationArrow, FaHome, FaColumns } from 'react-icons/fa';
import logo from '../assets/logo.png';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ROLE_ADMIN':
        return <span className="badge badge-pending" style={{ marginRight: 8 }}><FaShieldAlt size={12} style={{ marginRight: 4 }} /> Admin</span>;
      case 'ROLE_DRIVER':
        return <span className="badge badge-assigned" style={{ marginRight: 8 }}><FaTruck size={12} style={{ marginRight: 4 }} /> Driver</span>;
      case 'ROLE_PICKUP':
        return <span className="badge badge-picked" style={{ marginRight: 8 }}><FaLocationArrow size={12} style={{ marginRight: 4 }} /> Pickup Partner</span>;
      case 'ROLE_CUSTOMER':
      default:
        return <span className="badge badge-transit" style={{ marginRight: 8 }}><FaUser size={12} style={{ marginRight: 4 }} /> Customer</span>;
    }
  };

  const handleLogoutClick = () => setShowLogoutModal(true);
  const handleLogoutConfirm = () => {
    logout();
    setShowLogoutModal(false);
  };

  const getDashboardRoute = (role) => {
    if (role === 'ROLE_ADMIN') return '/admin';
    if (role === 'ROLE_DRIVER') return '/driver';
    if (role === 'ROLE_PICKUP') return '/pickup';
    return '/customer';
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="logo-section" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none' }}>
            <img src={logo} alt="EasyRoute Logo" style={{ height: '36px', width: '36px', objectFit: 'contain', borderRadius: '8px' }} />
            <span style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#18181b' }}>
              Easy<span style={{ color: '#ea580c' }}>Route</span>
            </span>
          </Link>

          {location.pathname === '/' && (
            <div className="navbar-anchor-links">
              <a href="#quick-dock" style={{ fontSize: '0.92rem', fontWeight: 600, color: '#3f3f46' }}>Track &amp; Quote</a>
              <a href="#solutions" style={{ fontSize: '0.92rem', fontWeight: 600, color: '#3f3f46' }}>Solutions</a>
              <a href="#fleet" style={{ fontSize: '0.92rem', fontWeight: 600, color: '#3f3f46' }}>Fleet &amp; Hubs</a>
              <a href="#services" style={{ fontSize: '0.92rem', fontWeight: 600, color: '#3f3f46' }}>Network</a>
            </div>
          )}

          <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        {/* Navigation Links */}
        {location.pathname !== '/' && (
          <Link 
            to="/" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.35rem', 
              fontWeight: 500, 
              fontSize: '0.95rem',
              color: 'var(--text-secondary)'
            }}
          >
            <FaHome size={16} />
            <span>Home</span>
          </Link>
        )}

        {user ? (
          <>
            {/* Logged In Navigation */}
            <Link 
              to={getDashboardRoute(user.role)} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.35rem', 
                fontWeight: 500, 
                fontSize: '0.95rem',
                color: location.pathname === getDashboardRoute(user.role) ? 'var(--color-primary)' : 'var(--text-secondary)'
              }}
            >
              <FaColumns size={16} />
              <span>Dashboard</span>
            </Link>



            <Link to="/profile" className="nav-user" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 0, 0, 0.03)', padding: '0.4rem 0.8rem', borderRadius: '50px', border: '1px solid var(--border-light)', textDecoration: 'none', cursor: 'pointer', transition: 'var(--transition)' }}>
              {getRoleBadge(user.role)}
              <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{user.name}</span>
            </Link>
            
            <button className="btn btn-secondary btn-sm" onClick={handleLogoutClick} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <FaSignOutAlt size={14} />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <>
            {/* Guest Navigation */}
            <Link to="/login" className="btn btn-secondary btn-sm" style={{ padding: '0.52rem 1.1rem', fontWeight: 600, color: '#18181b' }}>
              <span>Sign In</span>
            </Link>
            <Link to="/register" className="btn btn-sm" style={{ padding: '0.52rem 1.2rem', background: '#ea580c', color: '#ffffff', fontWeight: 700 }}>
              <span>Get Started</span>
            </Link>
          </>
        )}
          </div>
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div className="modal-content" style={{ maxWidth: '400px', textAlign: 'center', padding: '2rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <FaSignOutAlt size={48} style={{ color: 'var(--color-primary)', marginBottom: '1rem' }} />
              <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.25rem' }}>Confirm Logout</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', lineHeight: '1.5' }}>
                Are you sure you want to securely log out of your session?
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setShowLogoutModal(false)} style={{ flex: 1, padding: '0.75rem' }}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleLogoutConfirm} style={{ flex: 1, padding: '0.75rem' }}>
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
