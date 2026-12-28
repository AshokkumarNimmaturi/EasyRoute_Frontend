import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaEnvelope, FaLock, FaSpinner, FaEye, FaEyeSlash,
  FaShieldAlt, FaArrowRight, FaHeadset
} from 'react-icons/fa';
import logo from '../assets/logo.png';

const Login = () => {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'ROLE_ADMIN') {
        navigate('/admin');
      } else if (user.role === 'ROLE_DRIVER') {
        navigate('/driver');
      } else if (user.role === 'ROLE_PICKUP') {
        navigate('/pickup');
      } else {
        navigate('/customer');
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const isAccountBlockedError =
    typeof error === 'string' &&
    (error.toLowerCase().includes('lock') ||
      error.toLowerCase().includes('suspend') ||
      error.toLowerCase().includes('disable'));

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left Brand Showcase */}
        <div className="auth-brand-panel">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '2rem' }}>
              <img src={logo} alt="EasyRoute Logo" style={{ height: '42px', width: '42px', objectFit: 'contain', borderRadius: '10px' }} />
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#18181b', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  Easy<span style={{ color: '#ea580c' }}>Route</span>
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Express Cargo Portal
                </div>
              </div>
            </div>

            <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#18181b', lineHeight: 1.2, marginBottom: '0.85rem' }}>
              Welcome back to your account.
            </h1>
            <p style={{ color: '#52525b', fontSize: '0.94rem', lineHeight: 1.6, marginBottom: '1.85rem' }}>
              Sign in with your registered email and password to continue where you left off.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { icon: FaLock, color: '#ea580c', title: 'Single Account Sign-In', desc: 'Automatically opens your assigned EasyRoute workspace.' },
                { icon: FaShieldAlt, color: '#059669', title: 'Protected Session', desc: 'Encrypted login tokens keep your bookings and payouts safe.' },
                { icon: FaHeadset, color: '#d97706', title: 'Account Assistance', desc: 'Contact support@easyroute.com if your account needs review.' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    padding: '0.8rem 0.95rem',
                    background: 'rgba(255, 255, 255, 0.78)',
                    borderRadius: '12px',
                    border: '1px solid rgba(24, 24, 27, 0.07)'
                  }}>
                    <div style={{
                      width: 34,
                      height: 34,
                      borderRadius: '9px',
                      background: `${item.color}16`,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <Icon size={14} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#18181b' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#52525b' }}>{item.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ fontSize: '0.78rem', color: '#71717a', paddingTop: '1.5rem' }}>
            Need help signing in? <a href="mailto:support@easyroute.com" style={{ color: '#ea580c', fontWeight: 600 }}>support@easyroute.com</a>
          </div>
        </div>

        {/* Right Sign In Form */}
        <div className="auth-form-panel">
          <div style={{ marginBottom: '1.75rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ea580c', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
              Welcome Back
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#18181b', marginBottom: '0.35rem' }}>
              Sign In to Easy<span style={{ color: '#ea580c' }}>Route</span>
            </h2>
            <p style={{ color: '#52525b', fontSize: '0.9rem', margin: 0 }}>
              Enter your registered email and password to continue.
            </p>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#dc2626',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              marginBottom: '1.35rem',
              fontSize: '0.88rem',
              lineHeight: '1.45'
            }}>
              <div style={{ marginBottom: isAccountBlockedError ? '0.6rem' : '0' }}>
                {error}
              </div>
              {isAccountBlockedError && (
                <a
                  href={`mailto:support@easyroute.com?subject=Account%20Suspension%20Appeal&body=Hello%20Support%2C%0A%0AMy%20login%20email%20is:%20${email}%0A%0APlease%20review%20my%20account.`}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', borderColor: 'rgba(239, 68, 68, 0.35)', color: '#18181b', textDecoration: 'none' }}
                >
                  <FaEnvelope size={13} style={{ marginRight: '6px' }} />
                  <span>Contact Support</span>
                </a>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email" style={{ color: '#27272a', fontWeight: 600 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <FaEnvelope size={16} style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#71717a'
                }} />
                <input
                  id="email"
                  type="email"
                  required
                  className="form-input"
                  style={{ paddingLeft: '2.65rem', background: '#faf8f5', borderColor: 'rgba(24, 24, 27, 0.14)' }}
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.75rem' }}>
              <label className="form-label" htmlFor="password" style={{ color: '#27272a', fontWeight: 600 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <FaLock size={16} style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#71717a'
                }} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="form-input"
                  style={{ paddingLeft: '2.65rem', paddingRight: '2.65rem', background: '#faf8f5', borderColor: 'rgba(24, 24, 27, 0.14)' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#71717a',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash size={17} /> : <FaEye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn"
              style={{
                width: '100%',
                padding: '0.9rem',
                marginBottom: '1.35rem',
                background: 'linear-gradient(135deg, #ea580c, #d97706)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.98rem',
                boxShadow: '0 10px 24px -6px rgba(234, 88, 12, 0.4)'
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <FaSpinner size={16} style={{ marginRight: 6, animation: 'spin 1s linear infinite' }} />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <FaArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <div style={{
            textAlign: 'center',
            fontSize: '0.9rem',
            color: '#52525b',
            paddingTop: '1rem',
            borderTop: '1px solid rgba(24, 24, 27, 0.08)'
          }}>
            New to EasyRoute?{' '}
            <Link to="/register" style={{ fontWeight: 700, color: '#ea580c' }}>
              Create Free Account
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;
