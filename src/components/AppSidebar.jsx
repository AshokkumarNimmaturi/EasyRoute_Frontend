import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  FaColumns, FaUser, FaSignOutAlt, FaTruck, FaBox, FaShieldAlt,
  FaLocationArrow, FaChevronRight, FaChevronDown, FaBars, FaTimes, FaHome, FaCog,
  FaChartBar, FaCalendarAlt, FaRupeeSign, FaHeadset, FaCreditCard, FaComment, FaLayerGroup, FaCodeBranch, FaShieldVirus, FaUsers, FaEnvelope, FaChartLine
} from 'react-icons/fa';
import logo from '../assets/logo.png';

const ROLE_CONFIG = {
  ROLE_CUSTOMER: { label: 'Customer', route: '/customer', icon: FaUser },
  ROLE_DRIVER:   { label: 'Driver',   route: '/driver', icon: FaTruck },
  ROLE_PICKUP:   { label: 'Pickup Partner', route: '/pickup', icon: FaBox },
  ROLE_ADMIN:    { label: 'Admin',    route: '/admin', icon: FaShieldAlt },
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

  const isAdmin = user.role === 'ROLE_ADMIN';

  const adminSections = isAdmin
    ? [
        {
          heading: 'Operations',
          items: [
            { to: '/admin/metrics', label: 'Overview', icon: FaChartLine, matchExactOrRoot: '/admin' },
            { to: '/admin/track', label: 'Shipments', icon: FaBox },
            { to: '/admin/pairings', label: 'Consolidation', icon: FaLayerGroup },
            { to: '/admin/fleet', label: 'Fleet Registry', icon: FaTruck },
            { to: '/admin/trucks', label: 'Approvals', icon: FaShieldVirus },
            { to: '/admin/users', label: 'Users', icon: FaUsers },
            { to: '/admin/support', label: 'Support Tickets', icon: FaHeadset },
          ],
        },
        {
          heading: 'Pricing & System',
          items: [
            { to: '/admin/rates', label: 'Rate Cards', icon: FaRupeeSign },
            { to: '/pricing-calculator', label: 'Rate Calculator', icon: FaChartBar },
            { to: '/admin/logs', label: 'Audit Logs', icon: FaShieldAlt },
            { to: '/admin/versions', label: 'App Releases', icon: FaCodeBranch },
            { to: '/admin/notifications', label: 'Notifications', icon: FaEnvelope },
            { to: '/admin-settings', label: 'System Settings', icon: FaCog },
          ],
        },
      ]
    : [];

  const navItems = [
    { to: cfg.route, label: 'Dashboard', icon: FaColumns },
  ];

  if (user.role === 'ROLE_DRIVER') {
    navItems[0].subItems = [
      { to: '/driver/overview', label: 'Overview', icon: FaChartBar },
      { to: '/driver/vehicle', label: 'My Vehicle', icon: FaTruck },
      { to: '/driver/jobs', label: 'Active Jobs', icon: FaCalendarAlt, badge: 1 },
      { to: '/driver/earnings', label: 'Earnings', icon: FaRupeeSign },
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
      { to: '/pickup/earnings', label: 'Earnings Overview', icon: FaRupeeSign },
      { to: '/pickup/support', label: 'Contact Support', icon: FaHeadset },
    ];
  }

  if (user.role === 'ROLE_CUSTOMER') {
    navItems.push({ to: '/pricing-calculator', label: 'Rate Calculator', icon: FaBox });
  }

  navItems.push({ to: '/profile', label: 'My Profile', icon: FaUser });
  if (!isAdmin) {
    navItems.push({ to: '/support', label: 'Support', icon: FaHeadset });
  }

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
          width: '238px',
          height: '100vh',
          background: '#ffffff',
          borderRight: '1px solid #e4e4e7',
          display: 'flex', 
          flexDirection: 'column',
          position: 'sticky', top: 0,
          zIndex: 100, flexShrink: 0, overflowY: 'auto'
        }}
      >
        {/* Header / Logo */}
        <div style={{ padding: '16px 18px', borderBottom: '1px solid #f4f4f5', marginBottom: '10px' }}>
          <Link to="/" style={{ 
            display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none'
          }}>
            <img src={logo} alt="EasyRoute Logo" style={{ width: 28, height: 28, objectFit: 'contain', borderRadius: '6px' }} />
            <span style={{ 
              fontWeight: 800, fontSize: '1.15rem', color: '#18181b', letterSpacing: '-0.02em' 
            }}>
              Easy<span style={{ color: isAdmin ? '#ca8a04' : '#ea580c' }}>Route</span>
            </span>
          </Link>
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: isAdmin ? '14px' : '8px', padding: '0 12px' }}>
          {isAdmin ? (
            adminSections.map((section) => (
              <div key={section.heading} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  color: '#a1a1aa',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  padding: '0 10px 4px',
                }}>
                  {section.heading}
                </div>
                {section.items.map((item) => {
                  const isActive =
                    location.pathname === item.to ||
                    (item.matchExactOrRoot && location.pathname === item.matchExactOrRoot);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => closeSidebar && closeSidebar()}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        textDecoration: 'none',
                        fontSize: '0.84rem',
                        whiteSpace: 'nowrap',
                        color: isActive ? '#18181b' : '#52525b',
                        background: isActive ? '#fefce8' : 'transparent',
                        fontWeight: isActive ? 600 : 500,
                        borderLeft: isActive ? '3px solid #eab308' : '3px solid transparent',
                        transition: 'background 0.15s, color 0.15s',
                      }}
                    >
                      <item.icon size={14} style={{ color: isActive ? '#ca8a04' : '#71717a', flexShrink: 0 }} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))
          ) : (
            navItems.map(({ to, label, icon: Icon, subItems, badge }) => {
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
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '8px', marginTop: '4px', marginBottom: '6px' }}>
                    <div style={{ 
                      fontSize: '0.7rem', fontWeight: 800, color: '#71717a', 
                      textTransform: 'uppercase', marginBottom: '4px', letterSpacing: '0.07em', paddingLeft: '10px' 
                    }}>
                      {cfg.label.toUpperCase()} MENU
                    </div>
                    {subItems.map((sub) => {
                      const isSubActive = location.pathname === sub.to;
                      return (
                        <Link key={sub.to} to={sub.to} onClick={() => closeSidebar && closeSidebar()} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px', borderRadius: '9px',
                          textDecoration: 'none', 
                          fontSize: '0.88rem',
                          whiteSpace: 'nowrap',
                          color: isSubActive ? '#ea580c' : '#3f3f46',
                          background: isSubActive ? 'rgba(234, 88, 12, 0.09)' : 'transparent',
                          border: isSubActive ? '1px solid rgba(234, 88, 12, 0.18)' : '1px solid transparent',
                          fontWeight: isSubActive ? 700 : 500, transition: 'all 0.2s'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <sub.icon size={15} style={{ color: isSubActive ? '#ea580c' : '#71717a', flexShrink: 0 }} />
                            <span>{sub.label}</span>
                          </div>
                          {sub.badge && (
                            <div style={{ 
                              background: '#ea580c', color: '#fff', fontSize: '0.7rem', fontWeight: 800,
                              width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%'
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
          })
          )}
        </nav>

        {/* Right Actions & User Avatar */}
        <div style={{ padding: '24px 16px', borderTop: '1px solid rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Link
            to="/profile"
            onClick={() => closeSidebar && closeSidebar()}
            title="View Profile"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px',
              padding: '8px', borderRadius: '10px', textDecoration: 'none', cursor: 'pointer',
              background: location.pathname === '/profile' ? 'var(--color-primary-glow)' : 'transparent',
              transition: 'background 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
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
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {user.name.split(' ')[0]}
                </div>
                <div style={{ 
                  color: 'var(--color-primary)', fontSize: '0.75rem', fontWeight: 700
                }}>
                  {cfg.label}
                </div>
                {user.userCode && (
                  <div style={{
                    fontFamily: 'monospace',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    marginTop: '2px',
                    letterSpacing: '0.03em'
                  }}>
                    ID: {user.userCode}
                  </div>
                )}
              </div>
            </div>
            <FaChevronRight size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          </Link>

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
