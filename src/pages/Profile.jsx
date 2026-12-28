import React, { useState, useContext, useEffect, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { FaUser, FaHashtag, FaChartLine, FaTimes, FaBox, FaChevronDown, FaEdit, FaArrowRight, FaInfoCircle, FaLock, FaShieldVirus, FaCheck, FaCheckCircle, FaChevronUp, FaStar, FaCreditCard, FaTruck, FaEye, FaSpinner, FaEyeSlash, FaExclamationCircle, FaExclamationTriangle, FaBookOpen, FaChartBar, FaAward, FaArrowUp, FaBriefcase, FaCalendarAlt, FaQuestionCircle, FaBuilding, FaPaperPlane, FaPhone, FaEnvelope, FaMapMarkerAlt, FaSave, FaShieldAlt, FaCamera, FaSyncAlt, FaHandshake, FaMoneyBillWave, FaTrafficLight, FaBolt } from 'react-icons/fa';

// ─── Constants ─────────────────────────────────────────────────────────────

const ROLE_CONFIG = {
  ROLE_CUSTOMER: { label: 'Customer', icon: FaUser },
  ROLE_DRIVER:   { label: 'Driver',   icon: FaTruck },
  ROLE_PICKUP:   { label: 'Pickup Partner', icon: FaBox },
  ROLE_ADMIN:    { label: 'Admin',    icon: FaShieldAlt },
};

const INDIA_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana',
  'Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur',
  'Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Chandigarh','Puducherry','Other'
];

const FAQ_ITEMS = [
  { question: 'How do I book a new shipment?', answer: 'Log in as a Customer and navigate to the "Book Shipment" tab on your dashboard. Enter cargo details, weight, and pickup/drop locations. The platform auto-calculates routing and pricing.', roles: ['ROLE_CUSTOMER'] },
  { question: 'How can I track my active orders?', answer: 'Go to your dashboard and check the "Active Shipments" section. You can see real-time status updates from PENDING through DELIVERED for every booking.', roles: ['ROLE_CUSTOMER', 'ROLE_DRIVER', 'ROLE_PICKUP', 'ROLE_ADMIN'] },
  { question: 'What documents are required for truck verification?', answer: 'Drivers must upload a valid Registration Certificate (RC), a commercial driving licence, and optionally insurance documents. Admin reviews and approves within 24–48 hours.', roles: ['ROLE_DRIVER'] },
  { question: 'How does smart route consolidation work?', answer: 'Admins can group multiple shipments on the same pickup→drop city route onto one truck, reducing per-shipment cost by up to 40% and maximising truck utilisation.', roles: ['ROLE_ADMIN', 'ROLE_PICKUP'] },
  { question: 'How do I toggle my vehicle availability?', answer: 'From your Driver dashboard, toggle the "Available / Offline" switch in the top stats bar. Only online, verified drivers receive new shipment assignments.', roles: ['ROLE_DRIVER'] },
  { question: 'When do I receive my earnings payout?', answer: 'Your wallet is automatically credited when a shipment status changes to DELIVERED. You can request a bank withdrawal from your profile once your balance exceeds the minimum threshold.', roles: ['ROLE_DRIVER', 'ROLE_PICKUP'] },
  { question: 'How are cancellations handled?', answer: 'Customers can cancel PENDING or ASSIGNED shipments. Admins can cancel any shipment at any time with a reason. All cancellations are logged in the audit trail.', roles: ['ROLE_CUSTOMER', 'ROLE_ADMIN'] },
  { question: 'Who do I contact for billing discrepancies?', answer: 'Use the "Contact Admin" tab on this page and select "Payment & Billing" as the category. You can also email billing@easyroute.com directly.', roles: ['ROLE_CUSTOMER', 'ROLE_DRIVER', 'ROLE_PICKUP', 'ROLE_ADMIN'] },
];

// ─── Helper: Profile Completeness ───────────────────────────────────────────

function calcCompleteness(profile, role) {
  const fields = ['name', 'phone', 'profilePhotoUrl', 'address', 'city', 'state', 'pincode', 'bio'];
  if (role === 'ROLE_CUSTOMER')  fields.push('gstin');
  if (role === 'ROLE_DRIVER' || role === 'ROLE_PICKUP') fields.push('emergencyContacts', 'bankDetails', 'preferredRouteArea');
  const filled = fields.filter(f => profile[f] && profile[f].trim && profile[f].trim() !== '');
  return Math.round((filled.length / fields.length) * 100);
}

// ─── Helper: Initials Avatar ────────────────────────────────────────────────

function InitialsAvatar({ name, role, photoUrl, size = 68 }) {
  const initials = (name || 'U').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: photoUrl ? '#f4f4f5' : 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
      border: '2px solid var(--border-light)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden', flexShrink: 0,
      fontSize: size / 2.6, fontWeight: 700, color: '#fff',
      letterSpacing: '-0.02em'
    }}>
      {photoUrl ? <img src={photoUrl} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('personal');

  // ── Profile form state ────────────────────────────────────────────────────
  const [form, setForm] = useState({
    name: '', phone: '', profilePhotoUrl: '',
    address: '', city: '', state: '', pincode: '', bio: '',
    gstin: '', emergencyContacts: '', bankDetails: '', preferredRouteArea: '',
  });

  const [myRateCard, setMyRateCard] = useState(null);

  // ── Password form state ───────────────────────────────────────────────────
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });
  const [pwStrength, setPwStrength] = useState(0);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [faqSearch, setFaqSearch] = useState('');
  const [openFaq, setOpenFaq] = useState(null);
  const [contactForm, setContactForm] = useState({ subject: '', category: 'Technical Support', message: '' });
  const [contactTicket, setContactTicket] = useState('');
  const [editMode, setEditMode] = useState(false);

  // Photo upload state
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileInputRef = useRef(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4500);
  };

  // ── Fetch profile on mount ─────────────────────────────────────────────────
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');
        const data = res.data.data;
        const merged = {
          userCode: data.userCode || '',
          name: data.name || '',
          phone: data.phone || '',
          profilePhotoUrl: data.profilePhotoUrl || '',
          address: data.address || '',
          city: data.city || '',
          state: data.state || '',
          pincode: data.pincode || '',
          bio: data.bio || '',
          gstin: data.gstin || '',
          emergencyContacts: data.emergencyContacts || '',
          bankDetails: data.bankDetails || '',
          preferredRouteArea: data.preferredRouteArea || '',
        };
        setForm(merged);
        updateProfile(merged);
      } catch {
        showToast('error', 'Could not sync profile from server');
      } 
      
      try {
        const rateRes = await api.get('/rates/my-rate');
        setMyRateCard(rateRes.data);
      } catch (e) {
        console.warn("Could not fetch rate card", e);
      }
      
      setPageLoading(false);
    };
    if (user) fetchProfile();
  }, []);

  // ── Password strength meter ────────────────────────────────────────────────
  useEffect(() => {
    const p = pwForm.newPassword;
    let score = 0;
    if (p.length >= 6)  score++;
    if (p.length >= 10) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    setPwStrength(score);
  }, [pwForm.newPassword]);

  const pwStrengthLabel = ['', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'][pwStrength];
  const pwStrengthColor = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'][pwStrength];

  // ── FaSave profile ───────────────────────────────────────────────────────────
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      showToast('error', 'Name and phone number are required');
      return;
    }
    setLoading(true);
    try {
      const res = await api.put('/auth/me', form);
      const data = res.data.data;
      const updated = {
        userCode: data.userCode || user?.userCode || '',
        name: data.name, phone: data.phone, profilePhotoUrl: data.profilePhotoUrl,
        address: data.address || '', city: data.city || '', state: data.state || '',
        pincode: data.pincode || '', bio: data.bio || '', gstin: data.gstin || '',
        emergencyContacts: data.emergencyContacts || '', bankDetails: data.bankDetails || '',
        preferredRouteArea: data.preferredRouteArea || '',
      };
      setForm(prev => ({ ...prev, ...updated }));
      updateProfile(updated);
      setEditMode(false);
      showToast('success', 'Profile updated successfully');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  // ── Change password ────────────────────────────────────────────────────────
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) {
      showToast('error', 'Password must be at least 6 characters');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.put('/auth/me', { ...form, password: pwForm.newPassword });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('success', 'Password changed successfully! Keep it safe.');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  // ── Contact submit ────────────────────────────────────────────────────────
  const handleContact = async (e) => {
    e.preventDefault();
    if (!contactForm.subject.trim() || !contactForm.message.trim()) {
      showToast('error', 'Subject and message are required');
      return;
    }
    const categoryMap = {
      'Payment & Billing': 'PAYMENT',
      'Shipment Issue': 'SHIPMENT',
      'Technical Support': 'OTHER',
      'Account Moderation': 'OTHER',
      'Security Concern': 'OTHER',
      'Feature Request': 'OTHER',
      'Other': 'OTHER',
    };
    setLoading(true);
    try {
      const res = await api.post('/tickets', {
        subject: contactForm.subject,
        description: contactForm.message,
        category: categoryMap[contactForm.category] || 'OTHER',
      });
      const created = res.data?.data;
      setContactTicket(created?.id || 'SUBMITTED');
      setContactForm({ subject: '', category: 'Technical Support', message: '' });
      showToast('success', 'Support ticket submitted successfully');
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Failed to submit ticket');
    } finally {
      setLoading(false);
    }
  };

  // ── Profile Photo Upload ─────────────────────────────────────────────────────
  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select an image file (JPG, PNG, etc.)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'Image must be less than 10MB');
      return;
    }

    // Show local preview immediately
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);

    // Upload to backend
    setPhotoUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/upload/profile-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res.data?.data?.url || '';
      setForm(prev => ({ ...prev, profilePhotoUrl: uploadedUrl }));
      updateProfile({ profilePhotoUrl: uploadedUrl });
      showToast('success', 'Profile photo updated successfully!');
    } catch (err) {
      showToast('error', err?.message || 'Photo upload failed. Please try again.');
      setPhotoPreview(null);
    } finally {
      setPhotoUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const role = user?.role;
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.ROLE_CUSTOMER;
  const RoleIcon = cfg.icon;
  const completeness = calcCompleteness(form, role);
  const filteredFaqs = FAQ_ITEMS.filter(f =>
    f.roles.includes(role) &&
    (f.question.toLowerCase().includes(faqSearch.toLowerCase()) || f.answer.toLowerCase().includes(faqSearch.toLowerCase()))
  );

  const tabDefs = role === 'ROLE_ADMIN'
    ? [
        { id: 'personal', label: 'Personal Info', icon: FaUser },
        { id: 'security', label: 'Security',      icon: FaLock },
      ]
    : [
        { id: 'personal',      label: 'Personal Info',   icon: FaUser },
        { id: 'professional',  label: 'Professional',    icon: FaBriefcase },
        { id: 'security',      label: 'Security',        icon: FaLock },
        { id: 'stats',         label: 'Statistics',      icon: FaChartBar },
        { id: 'help',          label: 'Help & FAQ',      icon: FaBookOpen },
        { id: 'contact',       label: 'Contact Admin',   icon: FaEnvelope },
      ];

  if (pageLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', flexDirection: 'column', gap: '1rem' }}>
        <FaSpinner size={40} style={{ animation: 'spin 1s linear infinite', color: 'var(--color-primary)' }} />
        <p style={{ color: 'var(--text-muted)' }}>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '1.75rem 2.25rem', maxWidth: '1120px', margin: '0 auto', width: '100%' }}>

      {/* ── Toast ──────────────────────────────────────────────────────────── */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`} style={{ minWidth: 280 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>{toast.type === 'success' ? <FaCheck size={14} /> : <FaTimes size={14} />}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* ── Clean Top Account Header ───────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem',
        flexWrap: 'wrap',
        marginBottom: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Avatar — clickable to upload */}
          <div
            style={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }}
            title="Click to change profile photo"
            onClick={() => fileInputRef.current?.click()}
          >
            <InitialsAvatar
              name={form.name}
              role={role}
              photoUrl={photoPreview || form.profilePhotoUrl}
              size={58}
            />
            <div
              className="photo-upload-overlay"
              style={{
                position: 'absolute', inset: 0, borderRadius: '50%',
                background: 'rgba(24,24,27,0.55)',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                opacity: photoUploading ? 1 : 0,
                transition: 'opacity 0.2s',
                color: '#fff', fontSize: '0.58rem', fontWeight: 700, gap: 1,
              }}
            >
              {photoUploading
                ? <FaSpinner size={12} style={{ animation: 'spin 1s linear infinite' }} />
                : <FaCamera size={13} />}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoSelect}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                {form.name || user?.name}
              </h1>
              <span style={{
                background: 'var(--color-primary-glow)', color: 'var(--color-primary)', border: '1px solid var(--border-focus)',
                borderRadius: 5, padding: '0.12rem 0.5rem', fontSize: '0.72rem', fontWeight: 600,
                display: 'inline-flex', alignItems: 'center', gap: '0.28rem'
              }}>
                <RoleIcon size={10} /> {cfg.label}
              </span>
              {user?.emailVerified && (
                <span style={{ background: 'var(--color-primary-glow)', color: 'var(--color-primary)', border: '1px solid var(--border-focus)', borderRadius: 5, padding: '0.12rem 0.5rem', fontSize: '0.72rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.22rem' }}>
                  <FaCheck size={9} /> Verified
                </span>
              )}
              {(form.userCode || user?.userCode) && (
                <button
                  type="button"
                  title="Click to copy your Platform ID"
                  onClick={() => {
                    const code = form.userCode || user?.userCode;
                    navigator.clipboard?.writeText(code);
                    showToast('success', `Copied Platform ID: ${code}`);
                  }}
                  style={{
                    fontFamily: 'monospace',
                    background: '#ffffff',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 5,
                    padding: '0.12rem 0.55rem',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    letterSpacing: '0.02em',
                  }}
                >
                  {form.userCode || user?.userCode}
                </button>
              )}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>
              {[user?.email, form.phone, form.city].filter(Boolean).join(' · ')} · Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : 'Recently'}
            </p>
          </div>
        </div>

        {/* Right Actions & Completeness */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 8, padding: '0.42rem 0.75rem' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>Profile</span>
            <div style={{ width: 64, height: 5, background: '#f4f4f5', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 99, transition: 'width 0.5s ease', width: `${completeness}%`, background: 'var(--color-primary)' }} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{completeness}%</span>
          </div>

          {activeTab === 'personal' && !editMode && (
            <button onClick={() => setEditMode(true)} className="btn btn-primary btn-sm" style={{ padding: '0.48rem 0.9rem', fontSize: '0.82rem', borderRadius: 8, boxShadow: 'none' }}>
              <FaEdit size={12} /> <span>Edit Profile</span>
            </button>
          )}
          {activeTab === 'personal' && editMode && (
            <button onClick={() => setEditMode(false)} className="btn btn-secondary btn-sm" style={{ padding: '0.48rem 0.9rem', fontSize: '0.82rem', borderRadius: 8 }}>
              <FaTimes size={12} /> <span>Cancel</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Horizontal Underline Tabs (No Double Sidebar!) ─────────────────── */}
      <div className="profile-tabs-bar" role="tablist">
        {tabDefs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`profile-tab-btn ${isActive ? 'active' : ''}`}
            >
              <Icon size={13} style={{ color: isActive ? 'var(--color-primary)' : 'currentColor' }} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Full-Width Content Pane ────────────────────────────────────────── */}
      <div>

          {/* ════════════════════════════════════════════════════════════════
              TAB 1: PERSONAL INFO
          ════════════════════════════════════════════════════════════════ */}
          {activeTab === 'personal' && (
            <div className="pro-panel">
              {!editMode ? (
                /* ── Clean Sectioned Key-Value Layout (Zero Inner Gray Boxes) ── */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                  {/* Section 1: Identity & Contact */}
                  <div>
                    <div style={{ paddingBottom: '0.75rem', marginBottom: '1.15rem', borderBottom: '1px solid #f4f4f5' }}>
                      <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Identity &amp; Contact
                      </h3>
                      <p style={{ margin: '0.18rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Verified EasyRoute account identifiers used for bookings, payouts, and support tickets.
                      </p>
                    </div>

                    <div className="profile-kv-grid">
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Platform User ID</div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace' }}>
                          {form.userCode || user?.userCode || 'Assigning…'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Full Name</div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)' }}>{form.name || '—'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Email Address</div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.email || '—'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Phone Number</div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>{form.phone || '—'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Address & Bio */}
                  <div style={{ paddingTop: '1.25rem', borderTop: '1px solid #f4f4f5' }}>
                    <div style={{ paddingBottom: '0.75rem', marginBottom: '1.15rem', borderBottom: '1px solid #f4f4f5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          Address &amp; Overview
                        </h3>
                        <p style={{ margin: '0.18rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Primary operating location and short profile note.
                        </p>
                      </div>
                      {completeness < 100 && (
                        <button
                          type="button"
                          onClick={() => setEditMode(true)}
                          style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                        >
                          Add missing details →
                        </button>
                      )}
                    </div>

                    <div style={{ marginBottom: '1.25rem' }}>
                      <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Street Address</div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 500, color: form.address ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {form.address || 'Not provided'}
                      </div>
                    </div>

                    <div className="profile-kv-grid-3" style={{ marginBottom: '1.25rem' }}>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>City</div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 500, color: form.city ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {form.city || 'Not provided'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>State</div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 500, color: form.state ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {form.state || 'Not provided'}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Pincode</div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 500, fontFamily: 'monospace', color: form.pincode ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                          {form.pincode || '—'}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 500, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Bio / Notes</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 400, color: form.bio ? 'var(--text-secondary)' : 'var(--text-muted)', lineHeight: 1.55 }}>
                        {form.bio || 'No bio added yet.'}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* ── Edit Mode ──────────────────────────────────────────── */
                <form onSubmit={handleSaveProfile}>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Raj Kumar" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input className="form-input" type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" required />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-input" value={user?.email || ''} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>Email is your login identifier and cannot be changed.</p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Street Address</label>
                    <input className="form-input" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} placeholder="e.g. 42, MG Road, Koramangala" />
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input className="form-input" value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} placeholder="e.g. Bengaluru" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State</label>
                      <select className="form-select" value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))}>
                        <option value="">Select state...</option>
                        {INDIA_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Pincode</label>
                      <input className="form-input" value={form.pincode} onChange={e => setForm(p => ({ ...p, pincode: e.target.value }))} placeholder="560001" maxLength={6} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Profile Photo</label>
                      {/* Photo upload zone */}
                      <div
                        style={{
                          border: `2px dashed ${photoUploading ? 'var(--color-primary)' : 'var(--border-light)'}`,
                          borderRadius: 'var(--radius-md)',
                          padding: '0.65rem 0.85rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          cursor: photoUploading ? 'default' : 'pointer',
                          transition: 'all 0.2s',
                          background: photoUploading ? 'rgba(99,102,241,0.04)' : 'transparent',
                        }}
                        onClick={() => !photoUploading && fileInputRef.current?.click()}
                        onMouseEnter={e => { if (!photoUploading) e.currentTarget.style.borderColor = 'var(--color-primary)'; }}
                        onMouseLeave={e => { if (!photoUploading) e.currentTarget.style.borderColor = 'var(--border-light)'; }}
                      >
                        {/* Mini avatar preview */}
                        <div style={{
                          width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0,
                          background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          border: '2px solid var(--color-primary)',
                        }}>
                          {(photoPreview || form.profilePhotoUrl)
                            ? <img src={photoPreview || form.profilePhotoUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <FaUser size={18} style={{ color: '#fff' }} />
                          }
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          {photoUploading
                            ? <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}><FaSpinner size={12} style={{ animation: 'spin 1s linear infinite' }} /> Uploading…</p>
                            : <>
                                <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                  {(photoPreview || form.profilePhotoUrl) ? 'Click to change photo' : 'Click to upload photo'}
                                </p>
                                <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-muted)' }}>JPG, PNG, WEBP · Max 10MB</p>
                              </>
                          }
                        </div>
                        <FaCamera size={16} style={{ color: 'var(--text-muted)' }} />
                      </div>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label">Bio / Short Description</label>
                    <textarea className="form-textarea" rows={3} value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} placeholder="Tell others a bit about yourself or your business..." />
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? <><FaSpinner size={16} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</> : <><FaSave size={16} /> Save Changes</>}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              TAB 2: PROFESSIONAL DETAILS (ROLE-AWARE)
          ════════════════════════════════════════════════════════════════ */}
          {activeTab === 'professional' && (
            <div className="pro-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Professional Details</h3>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Business, operating corridor, and payout configuration.</p>
                </div>
                <span style={{ fontSize: '0.75rem', background: 'var(--color-primary-glow)', color: 'var(--color-primary)', border: '1px solid var(--border-focus)', padding: '0.2rem 0.65rem', borderRadius: 6, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  <RoleIcon size={11} /> {cfg.label}
                </span>
              </div>

              <form onSubmit={handleSaveProfile}>

                {/* CUSTOMER specific fields */}
                {role === 'ROLE_CUSTOMER' && (
                  <>
                    <div className="form-group">
                      <label className="form-label"><FaBuilding size={14} style={{ display: 'inline', marginRight: 4 }} /> GSTIN Number</label>
                      <input className="form-input" value={form.gstin} onChange={e => setForm(p => ({ ...p, gstin: e.target.value }))} placeholder="e.g. 29ABCDE1234F1Z5" maxLength={15} />
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>Required for business shipments and GST invoicing.</p>
                    </div>
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                      <label className="form-label">Business Type</label>
                      <select className="form-select" value={form.preferredRouteArea} onChange={e => setForm(p => ({ ...p, preferredRouteArea: e.target.value }))}>
                        <option value="">Select type...</option>
                        <option>Individual / Personal</option>
                        <option>MSME / Small Business</option>
                        <option>Mid-size Enterprise</option>
                        <option>Large Corporate</option>
                        <option>E-commerce Seller</option>
                        <option>Manufacturer / Exporter</option>
                      </select>
                    </div>
                  </>
                )}

                {/* DRIVER specific fields */}
                {role === 'ROLE_DRIVER' && (
                  <>
                    <div className="form-group">
                      <label className="form-label"><FaTruck size={14} style={{ display: 'inline', marginRight: 4 }} /> Preferred Operating Route / Area</label>
                      <input className="form-input" value={form.preferredRouteArea} onChange={e => setForm(p => ({ ...p, preferredRouteArea: e.target.value }))} placeholder="e.g. Bengaluru → Chennai, Pune → Mumbai" />
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>Admins use this to match you with same-route shipments for consolidation.</p>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Emergency Contact (Name &amp; Phone)</label>
                      <input className="form-input" value={form.emergencyContacts} onChange={e => setForm(p => ({ ...p, emergencyContacts: e.target.value }))} placeholder="e.g. Priya Kumar — 9876543210" />
                    </div>
                  </>
                )}

                {/* PICKUP specific fields */}
                {role === 'ROLE_PICKUP' && (
                  <>
                    <div className="form-group">
                      <label className="form-label"><FaBox size={14} style={{ display: 'inline', marginRight: 4 }} /> Service Area / City</label>
                      <input className="form-input" value={form.preferredRouteArea} onChange={e => setForm(p => ({ ...p, preferredRouteArea: e.target.value }))} placeholder="e.g. Indiranagar, Koramangala — Bengaluru" />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Emergency Contact (Name &amp; Phone)</label>
                      <input className="form-input" value={form.emergencyContacts} onChange={e => setForm(p => ({ ...p, emergencyContacts: e.target.value }))} placeholder="e.g. Ramesh — 9123456789" />
                    </div>
                  </>
                )}

                {/* ADMIN specific fields */}
                {role === 'ROLE_ADMIN' && (
                  <div className="form-group">
                    <label className="form-label"><FaShieldAlt size={14} style={{ display: 'inline', marginRight: 4 }} /> Department / Region Managed</label>
                    <input className="form-input" value={form.preferredRouteArea} onChange={e => setForm(p => ({ ...p, preferredRouteArea: e.target.value }))} placeholder="e.g. South Zone — Karnataka & Tamil Nadu" />
                  </div>
                )}

                {/* Bank Payout Setup — for Drivers and Pickup Partners */}
                {(role === 'ROLE_DRIVER' || role === 'ROLE_PICKUP') && (
                  <>
                    <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FaCreditCard size={16} style={{ color: 'var(--color-primary)' }} /> Bank Payout Setup
                      </h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Required to withdraw your wallet balance to your bank account.</p>
                    </div>

                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                      <label className="form-label">Bank Account Number & IFSC</label>
                      <input className="form-input" value={form.bankDetails} onChange={e => setForm(p => ({ ...p, bankDetails: e.target.value }))} placeholder="e.g. HDFC · 50100123456789 · HDFC0001234" />
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                        Format: Bank Name · Account Number · IFSC Code. This information is stored securely.
                      </p>
                    </div>
                  </>
                )}

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><FaSpinner size={16} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</> : <><FaSave size={16} /> Save Professional Details</>}
                </button>
              </form>

              {/* My Rate Card Widget */}
              {myRateCard && (
                <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-light)', paddingTop: '1.5rem' }}>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FaAward size={17} style={{ color: 'var(--color-primary)' }} /> My Active Rate Card
                  </h4>
                  <div className="pro-panel" style={{ background: 'var(--color-primary-glow)', border: '1px solid var(--border-light)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', padding: '1.15rem 1.25rem' }}>
                    <div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Base Fare</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>₹{myRateCard.baseFare ?? 0}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Commission</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>{myRateCard.commissionPercentage ?? 0}%</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Fixed Fee</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>₹{myRateCard.fixedFee ?? 0}</div>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.65rem' }}>
                    * This is your currently active rate card configuration. It determines your payouts for every completed shipment.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              TAB 3: SECURITY & PASSWORD
          ════════════════════════════════════════════════════════════════ */}
          {activeTab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* Change Password Card */}
              <div className="pro-panel">
                <h3 style={{ margin: '0 0 1.25rem', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-light)' }}>
                  Change Password
                </h3>

                <form onSubmit={handleChangePassword}>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        className="form-input"
                        type={showPw.new ? 'text' : 'password'}
                        value={pwForm.newPassword}
                        onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
                        placeholder="Minimum 6 characters"
                        style={{ paddingRight: '2.75rem' }}
                      />
                      <button type="button" onClick={() => setShowPw(p => ({ ...p, new: !p.new }))}
                        style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                        {showPw.new ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                      </button>
                    </div>

                    {/* Strength Meter */}
                    {pwForm.newPassword && (
                      <div style={{ marginTop: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '0.25rem' }}>
                          {[1,2,3,4,5].map(i => (
                            <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i <= pwStrength ? pwStrengthColor : 'var(--border-light)', transition: 'background 0.3s' }} />
                          ))}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: pwStrengthColor, fontWeight: 600 }}>
                          {pwStrengthLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label">Confirm New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        className="form-input"
                        type={showPw.confirm ? 'text' : 'password'}
                        value={pwForm.confirmPassword}
                        onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))}
                        placeholder="Re-enter new password"
                        style={{ paddingRight: '2.75rem', borderColor: pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword ? '#ef4444' : undefined }}
                      />
                      <button type="button" onClick={() => setShowPw(p => ({ ...p, confirm: !p.confirm }))}
                        style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                        {showPw.confirm ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                      </button>
                    </div>
                    {pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword && (
                      <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <FaTimes size={12} /> Passwords do not match
                      </p>
                    )}
                    {pwForm.confirmPassword && pwForm.confirmPassword === pwForm.newPassword && (
                      <p style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <FaCheck size={12} /> Passwords match
                      </p>
                    )}
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={loading || (pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword)}>
                    {loading ? <><FaSpinner size={16} style={{ animation: 'spin 1s linear infinite' }} /> Updating...</> : <><FaLock size={16} /> Change Password</>}
                  </button>
                </form>
              </div>

              {/* Security Info Card */}
              <div className="pro-panel">
                <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-light)' }}>
                  Account Security
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {[
                    { label: 'Email Verification', value: user?.emailVerified ? 'Verified' : 'Not Verified', ok: user?.emailVerified },
                    { label: 'Account Status', value: user?.isActive !== false ? 'Active & In Good Standing' : 'Suspended', ok: user?.isActive !== false },
                    { label: 'Auth Method', value: 'Email / Password (JWT)', ok: true },
                    { label: 'Two-Factor Auth', value: 'Not Enabled  (Coming in Phase 3)', ok: false },
                    { label: 'Role', value: cfg.label, ok: true },
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: i < 4 ? '1px solid var(--border-light)' : 'none' }}>
                      <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>{item.label}</span>
                      <span style={{ fontSize: '0.88rem', fontWeight: 700, color: item.ok ? '#10b981' : 'var(--text-secondary)' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Danger Zone */}
              <div className="glass-card" style={{ borderLeft: '3px solid #ef4444' }}>
                <h3 className="form-section-title" style={{ marginBottom: '1rem', color: '#ef4444', border: 'none', paddingBottom: 0 }}>
                  <FaExclamationTriangle size={20} /> Danger Zone
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  If you believe your account has been compromised, contact your administrator immediately.
                </p>
                <button className="btn btn-secondary btn-sm" style={{ color: '#ef4444', borderColor: '#ef4444' }} onClick={() => setActiveTab('contact')}>
                  <FaEnvelope size={14} /> Report Security Issue
                </button>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              TAB 4: ACTIVITY STATISTICS
          ════════════════════════════════════════════════════════════════ */}
          {activeTab === 'stats' && (
            <div className="pro-panel">
              <h3 style={{ margin: '0 0 1.25rem', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-light)' }}>
                Statistics Overview
              </h3>

              {/* Stats cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {role === 'ROLE_CUSTOMER' && [
                  { icon: FaBox, label: 'Total Shipments', value: '—', note: 'All bookings' },
                  { icon: FaCheckCircle, label: 'Delivered', value: '—', note: 'Successfully delivered' },
                  { icon: FaTimes, label: 'Cancelled', value: '—', note: 'Cancelled orders' },
                  { icon: FaMoneyBillWave, label: 'Amount Spent', value: '₹ —', note: 'Platform lifetime' },
                ].map((s, i) => <StatCard key={i} {...s} color="var(--color-primary)" />)}

                {role === 'ROLE_DRIVER' && [
                  { icon: FaTruck, label: 'Deliveries Made', value: '—', note: 'Completed runs' },
                  { icon: FaStar, label: 'Average Rating', value: '—', note: 'Customer ratings' },
                  { icon: FaMoneyBillWave, label: 'Total Earnings', value: '₹ —', note: 'Wallet credits' },
                  { icon: FaSyncAlt, label: 'Active Shipments', value: '—', note: 'In transit now' },
                ].map((s, i) => <StatCard key={i} {...s} color="var(--color-primary)" />)}

                {role === 'ROLE_PICKUP' && [
                  { icon: FaBox, label: 'Pickups Done', value: '—', note: 'Confirmed collections' },
                  { icon: FaHandshake, label: 'Handovers', value: '—', note: 'Goods handed to driver' },
                  { icon: FaMoneyBillWave, label: 'Total Earned', value: '₹ —', note: 'Wallet credits' },
                  { icon: FaSyncAlt, label: 'Current Job', value: 'None', note: 'Active pickup' },
                ].map((s, i) => <StatCard key={i} {...s} color="var(--color-primary)" />)}

                {role === 'ROLE_ADMIN' && [
                  { icon: FaBolt, label: 'Audit Actions', value: '—', note: 'Total logged actions' },
                  { icon: FaCheckCircle, label: 'Trucks Verified', value: '—', note: 'Approved this month' },
                  { icon: FaTrafficLight, label: 'Shipments Assigned', value: '—', note: 'Total assignments' },
                  { icon: FaBuilding, label: 'Platform Revenue', value: '₹ —', note: 'All-time fees' },
                ].map((s, i) => <StatCard key={i} {...s} color="var(--color-primary)" />)}
              </div>

              <div style={{ background: 'rgba(0,0,0,0.03)', borderRadius: 'var(--radius-md)', padding: '1.25rem', border: '1px dashed var(--border-light)', textAlign: 'center' }}>
                <FaArrowUp size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  Detailed analytics and charts will be available in Phase 3 with the live tracking dashboard.
                </p>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              TAB 5: HELP & FAQ
          ════════════════════════════════════════════════════════════════ */}
          {activeTab === 'help' && (
            <div className="pro-panel">
              <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-light)' }}>
                Help Centre &amp; FAQ
              </h3>

              <input
                className="form-input"
                placeholder="Search FAQ guides..."
                value={faqSearch}
                onChange={e => setFaqSearch(e.target.value)}
                style={{ marginBottom: '1.25rem' }}
              />

              {filteredFaqs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  <FaInfoCircle size={32} style={{ marginBottom: '0.5rem' }} />
                  <p>No guides match your search.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {filteredFaqs.map((faq, i) => (
                    <div key={i} onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      style={{
                        border: '1px solid var(--border-light)', borderRadius: '8px',
                        overflow: 'hidden', cursor: 'pointer',
                        borderLeft: openFaq === i ? '3px solid var(--color-primary)' : '3px solid transparent',
                        transition: 'all 0.2s ease'
                      }}>
                      <div style={{ padding: '0.9rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600, fontSize: '0.92rem' }}>
                        <span>{faq.question}</span>
                        {openFaq === i ? <FaChevronUp size={16} style={{ color: 'var(--color-primary)' }} /> : <FaChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
                      </div>
                      {openFaq === i && (
                        <div style={{ padding: '0 1rem 0.9rem', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, borderTop: '1px solid var(--border-light)' }}>
                          <p style={{ marginTop: '0.75rem' }}>{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {role !== 'ROLE_ADMIN' && (
                <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--color-primary-glow)', borderRadius: '8px', border: '1px solid var(--border-focus)' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 600 }}>
                    Still need help?
                  </p>
                  <button className="btn btn-primary btn-sm" onClick={() => setActiveTab('contact')}>
                    <FaEnvelope size={14} /> Contact Admin Team
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════
              TAB 6: CONTACT ADMIN
          ════════════════════════════════════════════════════════════════ */}
          {activeTab === 'contact' && role !== 'ROLE_ADMIN' && (
            <div className="pro-panel">
              <div style={{ marginBottom: '1.25rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>Contact Platform Support</h3>
                {(form.userCode || user?.userCode) && (
                  <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', padding: '0.2rem 0.65rem', borderRadius: 6, background: '#f4f4f5', border: '1px solid var(--border-light)', color: 'var(--text-primary)', fontWeight: 700 }}>
                    User ID: {form.userCode || user?.userCode}
                  </span>
                )}
              </div>

              {contactTicket ? (
                <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', padding: '1.5rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <FaCheckCircle size={40} style={{ color: '#10b981', marginBottom: '0.75rem' }} />
                  <h4 style={{ fontWeight: 800, marginBottom: '0.25rem', color: '#10b981' }}>Request Submitted!</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>Your ticket ID is</p>
                  <div style={{ fontFamily: 'monospace', fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', background: 'rgba(0,0,0,0.04)', padding: '0.5rem 1.5rem', borderRadius: 'var(--radius-sm)', display: 'inline-block' }}>
                    {contactTicket}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.75rem' }}>The admin team will reach out within 24 hours.</p>
                  <button className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }} onClick={() => setContactTicket('')}>
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1.5rem' }}>
                  <form onSubmit={handleContact}>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={contactForm.category} onChange={e => setContactForm(p => ({ ...p, category: e.target.value }))}>
                        <option>Technical Support</option>
                        <option>Payment &amp; Billing</option>
                        <option>Shipment Issue</option>
                        <option>Account Moderation</option>
                        <option>Security Concern</option>
                        <option>Feature Request</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Subject</label>
                      <input className="form-input" value={contactForm.subject} onChange={e => setContactForm(p => ({ ...p, subject: e.target.value }))} placeholder="Brief summary of your request..." required />
                    </div>
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                      <label className="form-label">Message</label>
                      <textarea rows={5} className="form-textarea" value={contactForm.message} onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))} placeholder="Describe your issue in detail..." required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                      <FaPaperPlane size={16} /> Submit Request
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {[
                      { icon: FaPhone, label: 'Helpline', value: '+91 1800 555 0199', sub: 'Mon–Sat, 9am–6pm IST' },
                      { icon: FaEnvelope, label: 'Email', value: 'support@easyroute.com', sub: 'Response within 24 hrs' },
                      { icon: FaMapMarkerAlt, label: 'HQ', value: 'Tower C, Outer Ring Road', sub: 'Bengaluru, KA 560103' },
                    ].map(({ icon: Icon, label, value, sub }, i) => (
                      <div key={i} style={{ background: 'rgba(0,0,0,0.03)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                          <Icon size={14} style={{ color: 'var(--color-primary)' }} /> {label}
                        </div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{value}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sub}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
    </div>
  );
};

// ─── Stat Card Helper Component ─────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, note, color }) => (
  <div style={{
    background: 'var(--bg-card)', border: '1px solid var(--border-light)',
    borderRadius: 'var(--radius-md)', padding: '1.25rem', textAlign: 'center',
    transition: 'all 0.2s ease',
  }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = color + '40'; }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--border-light)'; }}
  >
    <div style={{ marginBottom: '0.5rem', color: color || 'var(--color-primary)', display: 'flex', justifyContent: 'center' }}>
      {Icon && <Icon size={24} />}
    </div>
    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>{value}</div>
    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginTop: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{note}</div>
  </div>
);

export default Profile;
