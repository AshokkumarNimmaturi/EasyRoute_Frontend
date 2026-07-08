import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  FaColumns, FaUser, FaSignOutAlt, FaTruck, FaBox, FaShieldAlt,
  FaLocationArrow, FaChevronRight, FaChevronDown, FaBars, FaTimes, FaHome, FaCog,
  FaChartBar, FaCalendarAlt, FaDollarSign, FaHeadset, FaCreditCard, FaComment, FaLayerGroup, FaCodeBranch, FaShieldVirus, FaUsers, FaEnvelope, FaChartLine
} from 'react-icons/fa';
import logo from '../assets/logo.png';

const ROLE_CONFIG = {
  ROLE_CUSTOMER: { label: 'Customer', route: '/customer', icon: '👤' },
  ROLE_DRIVER:   { label: 'Driver',   route: '/driver', icon: '🚛' },
  ROLE_PICKUP:   { label: 'Pickup Partner', route: '/pickup', icon: '📦' },
  ROLE_ADMIN:    { label: 'Admin',    route: '/admin', icon: '⚡' },
};

const AppSidebar = ({ isOpen, closeSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  
  // Track expanded state for expandable nav items (like Dashboard)
  const [expandedNavs, setExpandedNavs] = useState({ Dashboard: true });

  if (!user) return null;

  const cfg = ROLE_CONFIG[user.role] || ROLE_CONFIG.ROLE_CUSTOMER;
  const initials = (user.name || 'U').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();

  const navItems = [
    { to: cfg.route, label: 'Dashboard', icon: FaColumns },
  ];

  if (user.role === 'ROLE_DRIVER') {
    navItems[0].subItems = [
      { to: '/driver/overview', label: 'Overview', icon: FaChartBar },
      { to: '/driver/vehicle', label: 'My Vehicle', icon: FaTruck },
      { to: '/driver/jobs', label: 'Active Jobs', icon: FaCalendarAlt, badge: 1 },
      { to: '/driver/earnings', label: 'Earnings', icon: FaDollarSign },
    ];
  }

  if (user.role === 'ROLE_CUSTOMER') {
    navItems[0].subItems = [
      { to: '/customer/book', label: 'Book Shipment', icon: FaBox },
      { to: '/customer/track', label: 'Track Packages', icon: FaLocationArrow },
      { to: '/customer/payments', label: 'Payment History', icon: FaCreditCard },
      { to: '/customer/support', label: 'Contact Support', icon: FaComment },
    ];
  }

  if (user.role === 'ROLE_PICKUP') {
    navItems[0].subItems = [
      { to: '/pickup/jobs', label: 'Active Jobs', icon: FaBox },
      { to: '/pickup/vehicle', label: 'My Vehicle', icon: FaTruck },
      { to: '/pickup/earnings', label: 'Earnings Overview', icon: FaDollarSign },
      { to: '/pickup/support', label: 'Contact Support', icon: FaHeadset },
    ];
  }

  if (user.role === 'ROLE_ADMIN') {
    navItems[0].subItems = [
      { to: '/admin/metrics', label: 'Metrics', icon: FaChartLine },
      { to: '/admin/profile', label: 'My Admin Profile', icon: FaUser },
      { to: '/admin/users', label: 'Users Manager', icon: FaUsers },
      { to: '/admin/fleet', label: 'Fleet Registry', icon: FaTruck },
      { to: '/admin/trucks', label: 'Approvals', icon: FaShieldVirus },
      { to: '/admin/track', label: 'Track Shipments', icon: FaBox },
      { to: '/admin/pairings', label: 'Consolidation', icon: FaLayerGroup },
      { to: '/admin/rates', label: 'Rate Management', icon: FaDollarSign },
      { to: '/admin/logs', label: 'Audit Logs', icon: FaShieldAlt },
      { to: '/admin/support', label: 'Support Tickets', icon: FaHeadset },
      { to: '/admin/versions', label: 'Version Control', icon: FaCodeBranch },
    ];
    
    // Top-level Notification Settings
    navItems.push({ to: '/admin/notifications', label: 'Notification Settings', icon: FaEnvelope });
  }

  if (user.role === 'ROLE_CUSTOMER' || user.role === 'ROLE_ADMIN') {
    navItems.push({ to: '/pricing-calculator', label: 'Pricing Calculator', icon: FaBox });
  }

  if (user.role === 'ROLE_ADMIN') {
    navItems.push({ to: '/admin-settings', label: 'System Settings', icon: FaCog });
  }

  // Support for everyone
  navItems.push({ to: '/support', label: 'Support', icon: FaHeadset });

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutConfirm = () => {
    logout();
    navigate('/login');
  };

  const toggleNav = (label) => {
    setExpandedNavs(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <>
      {isOpen && <div className="mobile-overlay" onClick={closeSidebar}></div>}
      <div 
        className={`global-sidebar ${isOpen ? 'open' : ''}`}
        style={{
          width: '240px',
          height: '100vh',
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(16px)',
          borderRight: '1px solid rgba(0,0,0,0.08)',
          display: 'flex', 
          flexDirection: 'column',
          position: 'sticky', top: 0,
          boxShadow: '4px 0 24px rgba(0,0,0,0.04)',
          zIndex: 100, flexShrink: 0, overflowY: 'auto'
        }}
      >
        {/* Header / Logo */}
        <div style={{ padding: '24px', marginBottom: '8px' }}>
          <Link to="/" style={{ 
            display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none'
          }}>
            <img src={logo} alt="EasyRoute Logo" style={{ width: 28, height: 28, objectFit: 'contain' }} />
            <span style={{ 
              fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' 
            }}>
              EasyRoute
            </span>
          </Link>
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', padding: '0 16px' }}>
          {navItems.map(({ to, label, icon: Icon, subItems, badge }) => {
            const isActive = location.pathname === to || (subItems && subItems.some(sub => location.pathname === sub.to));
            const isExpanded = expandedNavs[label];

            return (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Link 
                  to={subItems ? '#' : to} 
                  onClick={(e) => {
                    if (subItems) {
                      e.preventDefault();
                      toggleNav(label);
                    } else if (closeSidebar) {
                      closeSidebar();
                    }
                  }}
                  className={`side-nav-link ${isActive && !subItems ? 'active' : ''}`} 
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '8px',
                    textDecoration: 'none', color: (isActive && !subItems) ? 'var(--color-primary)' : 'var(--text-secondary)',
                    background: (isActive && !subItems) ? 'var(--color-primary-glow)' : 'transparent',
                    fontWeight: (isActive && !subItems) ? 600 : 500, transition: 'all 0.2s', cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Icon size={18} />
                    <span>{label}</span>
                  </div>
                  {badge && (
                    <div style={{ 
                      background: '#D97706', color: '#fff', fontSize: '0.75rem', fontWeight: 800,
                      width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%'
                    }}>
                      {badge}
                    </div>
                  )}
                  {subItems && (
                    isExpanded ? <FaChevronDown size={12} /> : <FaChevronRight size={12} />
                  )}
                </Link>

                {/* Sub Items (Expandable Menu) */}
                {subItems && isExpanded && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '16px', marginTop: '8px', marginBottom: '8px' }}>
                    <div style={{ 
                      fontSize: '0.75rem', fontWeight: 800, color: '#6B7280', 
                      textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em', paddingLeft: '8px' 
                    }}>
                      {cfg.label.toUpperCase()} MENU
                    </div>
                    {subItems.map((sub) => {
                      const isSubActive = location.pathname === sub.to;
                      return (
                        <Link key={sub.to} to={sub.to} onClick={() => closeSidebar && closeSidebar()} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderRadius: '8px',
                          textDecoration: 'none', 
                          color: isSubActive ? '#D97706' : '#4B5563', // Golden-ish active text color like the badge
                          background: isSubActive ? '#fff' : 'transparent',
                          boxShadow: isSubActive ? '0 2px 10px rgba(0,0,0,0.05)' : 'none',
                          fontWeight: isSubActive ? 700 : 600, transition: 'all 0.2s'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <sub.icon size={18} style={{ color: isSubActive ? '#D97706' : '#6B7280' }} />
                            <span>{sub.label}</span>
                          </div>
                          {sub.badge && (
                            <div style={{ 
                              background: '#D97706', color: '#fff', fontSize: '0.75rem', fontWeight: 800,
                              width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%'
                            }}>
                              {sub.badge}
                            </div>
                          )}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Actions & User Avatar */}
        <div style={{ padding: '24px 16px', borderTop: '1px solid rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, fontSize: '0.9rem', color: '#fff',
              border: '2px solid var(--color-primary-glow)'
            }}>
              {user.profilePhotoUrl
                ? <img src={user.profilePhotoUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                : initials}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                {user.name.split(' ')[0]}
              </div>
              <div style={{ 
                color: 'var(--color-primary)', fontSize: '0.75rem', fontWeight: 700
              }}>
                {cfg.label}
              </div>
            </div>
          </div>

          <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <FaSignOutAlt size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>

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

export default AppSidebar;
