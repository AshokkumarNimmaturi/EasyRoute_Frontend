import React from 'react';
import { Link } from 'react-router-dom';
import { FaEnvelope, FaShieldAlt, FaTruck, FaClock } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer style={{
      background: '#ffffff',
      color: '#52525b',
      borderTop: '3px solid #ea580c',
      padding: '4rem 2rem 2rem 2rem',
      marginTop: 'auto',
    }}>
      <div className="container" style={{ maxWidth: '1240px' }}>
        <div className="grid-3" style={{ gap: '2.5rem', marginBottom: '3rem' }}>
          
          {/* Brand Info */}
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.85rem', color: '#18181b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span>Easy</span><span style={{ color: '#ea580c' }}>Route</span>
            </h3>
            <p style={{ color: '#52525b', fontSize: '0.9rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              Built for Indian commerce — connecting B2B shippers, pickup hubs, and verified transporters with consolidated corridor pricing, GST billing, and live tracking across web and mobile.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#059669', fontWeight: 600 }}>
                <FaShieldAlt size={15} />
                <span>ISO 9001:2015 · GST Compliant Platform</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#52525b' }}>
                <FaClock size={14} style={{ color: '#ea580c' }} />
                <span>24×7 Operations &amp; Dispatch Support</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#18181b', marginBottom: '1rem' }}>
                Portals
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.7rem', padding: 0 }}>
                <li><Link to="/" style={{ fontSize: '0.9rem', color: '#52525b' }}>Home</Link></li>
                <li><Link to="/login" style={{ fontSize: '0.9rem', color: '#52525b' }}>Client Sign In</Link></li>
                <li><Link to="/register" style={{ fontSize: '0.9rem', color: '#52525b' }}>Shipper &amp; Fleet Sign Up</Link></li>
                <li><Link to="/pricing-calculator" style={{ fontSize: '0.9rem', color: '#52525b' }}>Rate Calculator</Link></li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: '0.88rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#18181b', marginBottom: '1rem' }}>
                Operations
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.7rem', padding: 0 }}>
                <li><a href="#quick-dock" style={{ fontSize: '0.9rem', color: '#52525b' }}>Track &amp; Quote</a></li>
                <li><a href="#solutions" style={{ fontSize: '0.9rem', color: '#52525b' }}>Express &amp; Surface</a></li>
                <li><a href="#fleet" style={{ fontSize: '0.9rem', color: '#52525b' }}>Fleet &amp; Hubs</a></li>
                <li><a href="#services" style={{ fontSize: '0.9rem', color: '#52525b' }}>Network SLA</a></li>
              </ul>
            </div>
          </div>

          {/* Enterprise Support Desks */}
          <div>
            <h4 style={{ fontSize: '0.88rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#18181b', marginBottom: '1rem' }}>
              Support &amp; Desks
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem', color: '#52525b' }}>
              <a href="mailto:support@easyroute.com" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#18181b', fontWeight: 600 }}>
                <FaEnvelope size={14} style={{ color: '#ea580c' }} />
                <span>support@easyroute.com</span>
              </a>
              <a href="mailto:billing@easyroute.com" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#52525b' }}>
                <FaEnvelope size={14} style={{ color: '#d97706' }} />
                <span>billing@easyroute.com</span>
              </a>
              <a href="mailto:escalations@easyroute.com" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#52525b' }}>
                <FaTruck size={14} style={{ color: '#059669' }} />
                <span>escalations@easyroute.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid rgba(24, 24, 27, 0.08)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.82rem',
          color: '#71717a'
        }}>
          <div>
            &copy; {new Date().getFullYear()} EasyRoute Logistics Platforms Private Limited. Made in India.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <a href="#solutions" style={{ color: '#52525b' }}>Service Charter</a>
            <a href="#services" style={{ color: '#52525b' }}>SLA Standards</a>
            <Link to="/support" style={{ color: '#52525b' }}>Help Center</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
