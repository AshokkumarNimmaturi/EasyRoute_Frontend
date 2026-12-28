import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaUser, FaEnvelope, FaLock, FaPhone, FaTruck, FaBox,
  FaSpinner, FaEye, FaEyeSlash, FaIdCard, FaArrowRight
} from 'react-icons/fa';
import logo from '../assets/logo.png';

const ROLE_OPTIONS = [
  { value: 'ROLE_CUSTOMER', label: 'Customer', desc: 'Book & track cargo', icon: FaUser },
  { value: 'ROLE_DRIVER', label: 'Driver', desc: 'Fleet line-haul', icon: FaTruck },
  { value: 'ROLE_PICKUP', label: 'Pickup Partner', desc: 'Hub collections', icon: FaBox },
];

const Register = () => {
  const { register } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('ROLE_CUSTOMER');

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const updated = { ...prev };
      delete updated[field];
      return updated;
    });
  };

  const getFieldStyle = (field, extra = {}) => ({
    paddingLeft: '2.65rem',
    background: '#faf8f5',
    borderColor: fieldErrors[field] ? '#ef4444' : 'rgba(24, 24, 27, 0.14)',
    ...extra,
    ...(fieldErrors[field]
      ? {
          borderColor: '#ef4444',
          boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.15)',
        }
      : {}),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const nextFieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      nextFieldErrors.name = 'Name is required';
    } else if (trimmedName.length > 150) {
      nextFieldErrors.name = 'Name must be at most 150 characters';
    }

    const emailRegex = /^[a-zA-Z0-9_+&*-]+(?:\.[a-zA-Z0-9_+&*-]+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,7}$/;
    if (!trimmedEmail) {
      nextFieldErrors.email = 'Email is required';
    } else if (!emailRegex.test(trimmedEmail)) {
      nextFieldErrors.email = 'Please enter a fully qualified email address (e.g., user@domain.com or .co)';
    }

    if (!trimmedPhone) {
      nextFieldErrors.phone = 'Phone is required';
    } else if (trimmedPhone.length < 10 || trimmedPhone.length > 15) {
      nextFieldErrors.phone = 'Phone must be between 10 and 15 digits';
    }

    if (!role) {
      nextFieldErrors.role = 'Role is required';
    }

    if (!password) {
      nextFieldErrors.password = 'Password is required';
    } else if (password.length < 6) {
      nextFieldErrors.password = 'Password must be at least 6 characters';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError(Object.values(nextFieldErrors)[0]);
      return;
    }

    setLoading(true);

    try {
      await register(trimmedName, trimmedEmail, trimmedPhone, password, role);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      if (err && typeof err === 'object') {
        setFieldErrors(err.fieldErrors || {});
        setError(err.message || 'Registration failed');
      } else {
        setError(err || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left Onboarding Value Panel */}
        <div className="auth-brand-panel">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '2rem' }}>
              <img src={logo} alt="EasyRoute Logo" style={{ height: '42px', width: '42px', objectFit: 'contain', borderRadius: '10px' }} />
              <div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#18181b', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  Easy<span style={{ color: '#ea580c' }}>Route</span>
                </div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Account Onboarding
                </div>
              </div>
            </div>

            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.32rem 0.75rem',
              borderRadius: '50px',
              background: '#ffffff',
              border: '1px solid rgba(5, 150, 105, 0.25)',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: '#059669',
              marginBottom: '1rem'
            }}>
              <FaIdCard size={11} />
              <span>Quick 3-Step Onboarding</span>
            </span>

            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#18181b', lineHeight: 1.18, marginBottom: '0.85rem' }}>
              What happens after you register.
            </h1>
            <p style={{ color: '#52525b', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.75rem' }}>
              Pick your account type on the right — here is what you’ll need to get verified quickly:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { step: '01', title: 'Unique EasyRoute User ID', desc: 'Your ER-U code is issued on signup for orders & support tickets.' },
                { step: '02', title: 'Documents (Drivers & Partners)', desc: 'Keep your Vehicle RC & Driving License ready after signing in.' },
                { step: '03', title: 'Profile & Payout Setup', desc: 'Add GSTIN (for shippers) or bank/route details in My Profile.' },
              ].map((item) => (
                <div key={item.step} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: '0.8rem 0.95rem',
                  background: 'rgba(255, 255, 255, 0.78)',
                  borderRadius: '12px',
                  border: '1px solid rgba(24, 24, 27, 0.07)'
                }}>
                  <span style={{
                    minWidth: 28,
                    height: 28,
                    borderRadius: '8px',
                    background: '#18181b',
                    color: '#fb923c',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {item.step}
                  </span>
                  <div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#18181b' }}>{item.title}</div>
                    <div style={{ fontSize: '0.77rem', color: '#52525b' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '0.78rem', color: '#71717a', paddingTop: '1.5rem' }}>
            Onboarding help: <a href="mailto:support@easyroute.com" style={{ color: '#ea580c', fontWeight: 600 }}>support@easyroute.com</a>
          </div>
        </div>

        {/* Right Sign Up Form */}
        <div className="auth-form-panel">
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ea580c', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>
              Get Started
            </div>
            <h2 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#18181b', marginBottom: '0.3rem' }}>
              Create Your Account
            </h2>
            <p style={{ color: '#52525b', fontSize: '0.88rem', margin: 0 }}>
              Choose your role and enter your details below.
            </p>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#dc2626',
              padding: '0.8rem 1rem',
              borderRadius: '12px',
              marginBottom: '1.25rem',
              fontSize: '0.88rem'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              background: 'rgba(5, 150, 105, 0.1)',
              border: '1px solid rgba(5, 150, 105, 0.28)',
              color: '#059669',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              marginBottom: '1.25rem',
              fontSize: '0.9rem',
              fontWeight: 600,
              textAlign: 'center'
            }}>
              Registration successful! Redirecting to sign in...
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Interactive Role Selector */}
            <div className="form-group">
              <label className="form-label" style={{ color: fieldErrors.role ? '#ef4444' : '#27272a', fontWeight: 600 }}>
                Select Account Type
              </label>
              <div className="auth-role-grid">
                {ROLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setRole(opt.value);
                        clearFieldError('role');
                      }}
                      style={{
                        padding: '0.65rem 0.6rem',
                        borderRadius: '12px',
                        border: active ? '2px solid #ea580c' : '1px solid rgba(24, 24, 27, 0.14)',
                        background: active ? 'rgba(234, 88, 12, 0.08)' : '#faf8f5',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'var(--transition)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.2rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.82rem', color: active ? '#ea580c' : '#18181b' }}>
                        <Icon size={13} />
                        <span>{opt.label}</span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#71717a' }}>{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
              {fieldErrors.role && (
                <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.35rem', marginBottom: 0 }}>
                  {fieldErrors.role}
                </p>
              )}
            </div>

            <div className="grid-2" style={{ gap: '0.9rem', marginBottom: '0.15rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="name" style={{ color: fieldErrors.name ? '#ef4444' : '#27272a', fontWeight: 600 }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <FaUser size={15} style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: fieldErrors.name ? '#ef4444' : '#71717a'
                  }} />
                  <input
                    id="name"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="form-input"
                    style={getFieldStyle('name')}
                    placeholder="Ramya Peddinti"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                    }}
                  />
                </div>
                {fieldErrors.name && (
                  <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.35rem', marginBottom: 0 }}>
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="phone" style={{ color: fieldErrors.phone ? '#ef4444' : '#27272a', fontWeight: 600 }}>Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <FaPhone size={15} style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: fieldErrors.phone ? '#ef4444' : '#71717a'
                  }} />
                  <input
                    id="phone"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className="form-input"
                    style={getFieldStyle('phone')}
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                  />
                </div>
                {fieldErrors.phone && (
                  <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.35rem', marginBottom: 0 }}>
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email" style={{ color: fieldErrors.email ? '#ef4444' : '#27272a', fontWeight: 600 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <FaEnvelope size={15} style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: fieldErrors.email ? '#ef4444' : '#71717a'
                }} />
                <input
                  id="email"
                  type="email"
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="form-input"
                  style={getFieldStyle('email')}
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                />
              </div>
              {fieldErrors.email && (
                <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.35rem', marginBottom: 0 }}>
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: '1.65rem' }}>
              <label className="form-label" htmlFor="password" style={{ color: fieldErrors.password ? '#ef4444' : '#27272a', fontWeight: 600 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <FaLock size={15} style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: fieldErrors.password ? '#ef4444' : '#71717a'
                }} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="form-input"
                  style={getFieldStyle('password', { paddingRight: '2.65rem' })}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError('password');
                  }}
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
                    color: fieldErrors.password ? '#ef4444' : '#71717a',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash size={17} /> : <FaEye size={17} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '0.35rem', marginBottom: 0 }}>
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn"
              style={{
                width: '100%',
                padding: '0.9rem',
                marginBottom: '1.25rem',
                background: 'linear-gradient(135deg, #ea580c, #d97706)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.98rem',
                boxShadow: '0 10px 24px -6px rgba(234, 88, 12, 0.4)'
              }}
              disabled={loading || success}
            >
              {loading ? (
                <>
                  <FaSpinner size={16} style={{ marginRight: 6, animation: 'spin 1s linear infinite' }} />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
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
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 700, color: '#ea580c' }}>
              Sign In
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

export default Register;
