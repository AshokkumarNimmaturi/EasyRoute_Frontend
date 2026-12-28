import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaShieldAlt, FaArrowRight, FaLocationArrow, FaLayerGroup,
  FaMapMarkerAlt, FaTachometerAlt, FaAward, FaCheckCircle,
  FaSearch, FaCalculator, FaTruck, FaBox, FaClock, FaCreditCard,
  FaSpinner
} from 'react-icons/fa';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import logo from '../assets/logo.png';

const LANDING_DATA = {
  hero: {
    badge: 'Next-Gen Smart Logistics',
    titleLine1: 'Consolidate Freight.',
    titleHighlight: 'Cut Shipping Costs.',
    subtitle:
      'EasyRoute connects corporate shippers with pre-verified logistics carriers. We pool smaller consignments along matching routes, optimizing empty carriage spaces to cut shipping costs by up to 40%.',
  },
  features: {
    heading: 'Why Choose EasyRoute?',
    subheading:
      'Our unified digital registry eliminates brokerage margins. Get direct carrier pairing with full workflow status transparency.',
    list: [
      {
        title: 'Smart Load Consolidation',
        description:
          'Our system matches smaller bookings going to identical sorting hubs. Consolidate your cargo onto a shared driver run to pay fraction rates.',
        icon: 'LayerGroup',
      },
      {
        title: '100% Pre-Verified Carriers',
        description:
          'Vehicles must upload active registration certificates, commercial driver licenses, and cargo liability policies.',
        icon: 'ShieldAlt',
      },
      {
        title: 'End-to-End Tracking',
        description:
          'From dispatch confirmation to pickup partner handovers and final gate delivery, every waypoint updates live in the dashboard.',
        icon: 'LocationArrow',
      },
    ],
  },
  fleet: {
    heading: 'Flexible Verified Carrier Fleet',
    subheading:
      'We register a wide array of transporter vehicles configured for specific transit routes. This allows shippers to scale capacity on-demand.',
    list: [
      { title: 'Light Commercial Vehicles (LCVs):', desc: 'Max 1.5 - 3.5 Tons (Intra-city deliveries)' },
      { title: 'Medium Duty Trucks (MDTs):', desc: 'Max 5 - 12 Tons (Inter-city hubs)' },
      { title: 'Heavy Duty Freighters:', desc: 'Up to 25 Tons (Long-haul highway routes)' },
      { title: 'Refrigerated Cargo Units:', desc: 'Climate control for perishables' },
    ],
  },
  stats: {
    heading: 'Engineered for Performance',
    subheading: 'We hold our pickup partners and driver networks to high service agreements.',
    list: [
      {
        value: '99.8%',
        label: 'On-Time Dispatch Rate',
        desc: 'Routes map instantly to active available haulers, meaning minimal processing delay in hubs.',
        icon: 'TachometerAlt',
      },
      {
        value: '100%',
        label: 'Verified Documentation',
        desc: 'Mandatory background verification checks for every driver profile and carrier insurance record.',
        icon: 'ShieldAlt',
      },
      {
        value: '50+',
        label: 'Consolidation Hubs',
        desc: 'Strategically mapped pickup sorting points across major commercial corridors.',
        icon: 'MapMarkerAlt',
      },
    ],
  },
};

const INDIAN_HUB_ZONES = [
  { region: 'North Corridor', cities: 'Delhi NCR · Jaipur · Chandigarh · Lucknow', hubs: '14 Hubs', color: '#ea580c' },
  { region: 'West Corridor', cities: 'Mumbai · Bhiwandi · Pune · Ahmedabad · Surat', hubs: '16 Hubs', color: '#d97706' },
  { region: 'South Corridor', cities: 'Bengaluru · Chennai · Hyderabad · Kochi', hubs: '15 Hubs', color: '#059669' },
  { region: 'East Corridor', cities: 'Kolkata · Bhubaneswar · Patna · Guwahati', hubs: '8 Hubs', color: '#52525b' },
];

const ENTERPRISE_SERVICES = [
  {
    tag: 'EXPRESS AIR & PARCEL',
    title: 'Next-Day Metro Express',
    desc: 'Time-definite door-to-door delivery for urgent B2B consignments, documents, and high-value retail parcels across Indian metros.',
    sla: '24–48 hr Metro SLA',
    icon: FaLocationArrow,
    accent: '#ea580c',
  },
  {
    tag: 'HIGHWAY CORRIDORS',
    title: 'Surface & LTL Freight',
    desc: 'Scheduled Golden Quadrilateral trunk lines with hub-to-hub consolidation for multi-box commercial and factory loads.',
    sla: 'Up to 40% Cost Savings',
    icon: FaTruck,
    accent: '#059669',
  },
  {
    tag: 'SMART POOLING',
    title: 'Load Consolidation Engine',
    desc: 'Combine compatible loads headed to identical sorting hubs onto verified fleet vehicles to avoid empty-mile surcharges.',
    sla: 'Zone-Wise Dynamic Rates',
    icon: FaLayerGroup,
    accent: '#d97706',
  },
  {
    tag: 'UPI · RAZORPAY · COD',
    title: 'GST Billing & Instant Checkout',
    desc: 'UPI, Cards, NetBanking via Razorpay alongside verified Cash-on-Delivery collection and transparent payout splits.',
    sla: 'GST-Ready Digital Bilty',
    icon: FaCreditCard,
    accent: '#18181b',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Check Pincode Rate & Book',
    desc: 'Calculate zone, chargeable weight, fuel surcharge, and GST in INR before confirming dispatch.',
  },
  {
    step: '02',
    title: 'Local Pickup Handover',
    desc: 'Verified pickup partners collect parcels from your warehouse and scan them into the city hub.',
  },
  {
    step: '03',
    title: 'Consolidated Highway Run',
    desc: 'RC, license, and insurance-checked transporters move pooled loads across inter-state corridors.',
  },
  {
    step: '04',
    title: 'Live Tracking & Payout',
    desc: 'End-to-end milestone tracking on Web & Mobile with automated notifications and driver settlement.',
  },
];

const Landing = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Track & Quick Rate Quote Dock state
  const [dockTab, setDockTab] = useState('track'); // 'track' | 'quote'
  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackHint, setTrackHint] = useState('');

  const [pickupPincode, setPickupPincode] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [weightKg, setWeightKg] = useState('10');
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteResult, setQuoteResult] = useState(null);
  const [quoteError, setQuoteError] = useState('');

  const renderIcon = (iconName, size, style) => {
    switch (iconName) {
      case 'LayerGroup': return <FaLayerGroup size={size} style={style} />;
      case 'ShieldAlt': return <FaShieldAlt size={size} style={style} />;
      case 'LocationArrow': return <FaLocationArrow size={size} style={style} />;
      case 'TachometerAlt': return <FaTachometerAlt size={size} style={style} />;
      case 'MapMarkerAlt': return <FaMapMarkerAlt size={size} style={style} />;
      default: return <FaCheckCircle size={size} style={style} />;
    }
  };

  const getDashboardRoute = (role) => {
    if (role === 'ROLE_ADMIN') return '/admin';
    if (role === 'ROLE_DRIVER') return '/driver';
    if (role === 'ROLE_PICKUP') return '/pickup';
    return '/customer/track';
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    setTrackHint('');
    if (!trackingQuery.trim()) {
      setTrackHint('Enter a Shipment ID or Waybill reference to track.');
      return;
    }
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(getDashboardRoute(user.role));
  };

  const handleQuickQuote = async (e) => {
    e.preventDefault();
    setQuoteError('');
    setQuoteResult(null);

    if (!pickupPincode.trim() || !deliveryPincode.trim() || !weightKg) {
      setQuoteError('Enter origin pincode, destination pincode, and weight.');
      return;
    }

    if (!user) {
      navigate('/login');
      return;
    }

    setQuoteLoading(true);
    try {
      const res = await api.post('/pricing/calculate', {
        pickupPincode: pickupPincode.trim(),
        deliveryPincode: deliveryPincode.trim(),
        actualWeight: parseFloat(weightKg),
        length: 0,
        breadth: 0,
        height: 0,
        paymentMode: 'PREPAID',
        codAmount: 0,
      });
      setQuoteResult(res.data?.data || null);
    } catch (err) {
      setQuoteError(err?.message || 'Could not calculate live quote. Please open Pricing Calculator.');
    } finally {
      setQuoteLoading(false);
    }
  };

  const landingData = LANDING_DATA;
  const featuresList = landingData.features.list;
  const fleetList = landingData.fleet.list;
  const statsList = landingData.stats.list;
  const bestOption = quoteResult?.courierOptions?.[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: '#faf8f5' }}>

      {/* 1. WARM EXECUTIVE INDIAN HERO (NO STOCK TRUCK PHOTOS) */}
      <section className="landing-hero">
        <div className="container" style={{ maxWidth: '1240px', position: 'relative', zIndex: 2 }}>
          <div className="grid-2" style={{ gap: '3.5rem', alignItems: 'center' }}>

            {/* Left Copy */}
            <div style={{ animation: 'fadeInUp 0.6s ease-out' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.55rem',
                padding: '0.45rem 1rem',
                background: '#ffffff',
                border: '1px solid rgba(234, 88, 12, 0.28)',
                borderRadius: '50px',
                marginBottom: '1.5rem',
                boxShadow: '0 4px 14px rgba(24, 24, 27, 0.05)'
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ea580c' }} />
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#d4d4d8' }} />
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#059669' }} />
                </span>
                <FaAward size={14} style={{ color: '#ea580c' }} />
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#18181b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  {landingData.hero?.badge || 'Next-Gen Smart Logistics'}
                </span>
              </div>

              <h1
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)', fontWeight: 800, lineHeight: 1.08, marginBottom: '1.25rem', color: '#18181b' }}
              >
                {landingData.hero.titleLine1} <br />
                <span style={{ color: '#ea580c' }}>{landingData.hero.titleHighlight}</span>
              </h1>

              <p style={{
                color: '#52525b',
                fontSize: '1.08rem',
                lineHeight: 1.65,
                marginBottom: '2rem',
                maxWidth: '580px'
              }}>
                {landingData.hero?.subtitle}
              </p>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2.25rem' }}>
                <Link
                  to={user ? getDashboardRoute(user.role) : '/register'}
                  className="btn"
                  style={{
                    padding: '0.9rem 2rem',
                    fontSize: '0.98rem',
                    background: 'linear-gradient(135deg, #ea580c, #d97706)',
                    color: '#ffffff',
                    fontWeight: 700,
                    boxShadow: '0 10px 25px -5px rgba(234, 88, 12, 0.38)'
                  }}
                >
                  <span>{user ? 'Go to Dashboard' : 'Start Shipping Now'}</span>
                  <FaArrowRight size={16} />
                </Link>
                <Link
                  to={user ? '/pricing-calculator' : '/login'}
                  className="btn"
                  style={{
                    padding: '0.9rem 1.85rem',
                    fontSize: '0.98rem',
                    background: '#ffffff',
                    color: '#18181b',
                    border: '1px solid rgba(24, 24, 27, 0.16)',
                    fontWeight: 700
                  }}
                >
                  <span>{user ? 'Open Rate Calculator' : 'Client Portal Sign In'}</span>
                </Link>
              </div>

              {/* Trust Strip */}
              <div style={{
                display: 'flex',
                gap: '2rem',
                flexWrap: 'wrap',
                paddingTop: '1.25rem',
                borderTop: '1px solid rgba(24, 24, 27, 0.1)'
              }}>
                <div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ea580c' }}>99.8%</div>
                  <div style={{ fontSize: '0.78rem', color: '#52525b', fontWeight: 600 }}>On-Time Dispatch</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#18181b' }}>50+ Hubs</div>
                  <div style={{ fontSize: '0.78rem', color: '#52525b', fontWeight: 600 }}>Pan-India Network</div>
                </div>
                <div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#059669' }}>GST Ready</div>
                  <div style={{ fontSize: '0.78rem', color: '#52525b', fontWeight: 600 }}>Web &amp; Mobile App</div>
                </div>
              </div>
            </div>

            {/* Right Animated EasyRoute Brand Graphic */}
            <div style={{ animation: 'fadeInUp 0.8s ease-out', position: 'relative' }}>
              <div style={{
                position: 'relative',
                background: 'linear-gradient(145deg, #ffffff 0%, #faf6f0 60%, #f1f8f4 100%)',
                borderRadius: '24px',
                padding: '1.75rem',
                border: '1px solid rgba(24, 24, 27, 0.1)',
                boxShadow: '0 28px 60px -16px rgba(24, 24, 27, 0.14)',
                overflow: 'hidden',
                minHeight: '380px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                {/* Subtle Engineering Grid Background */}
                <svg
                  viewBox="0 0 520 360"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="erGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(24,24,27,0.045)" strokeWidth="1" />
                    </pattern>
                    <linearGradient id="routeSaffron" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ea580c" stopOpacity="0.25" />
                      <stop offset="50%" stopColor="#ea580c" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.4" />
                    </linearGradient>
                    <linearGradient id="routeEmerald" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#059669" stopOpacity="0.25" />
                      <stop offset="50%" stopColor="#059669" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>

                  <rect width="520" height="360" fill="url(#erGrid)" />

                  {/* Static faint corridor tracks */}
                  <path d="M 55 245 Q 185 85 260 175 T 465 110" fill="none" stroke="rgba(234,88,12,0.14)" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 75 105 Q 200 265 260 175 T 445 265" fill="none" stroke="rgba(5,150,105,0.14)" strokeWidth="3" strokeLinecap="round" />

                  {/* Animated glowing route streams */}
                  <path
                    d="M 55 245 Q 185 85 260 175 T 465 110"
                    fill="none"
                    stroke="url(#routeSaffron)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeDasharray="12 10"
                    className="er-flow-line"
                  />
                  <path
                    d="M 75 105 Q 200 265 260 175 T 445 265"
                    fill="none"
                    stroke="url(#routeEmerald)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeDasharray="10 10"
                    className="er-flow-line-reverse"
                  />

                  {/* Animated Hub Nodes */}
                  <g>
                    <circle cx="55" cy="245" r="14" fill="rgba(234,88,12,0.14)" className="er-pulse-ring" />
                    <circle cx="55" cy="245" r="5.5" fill="#ea580c" />

                    <circle cx="75" cy="105" r="14" fill="rgba(5,150,105,0.14)" className="er-pulse-ring" />
                    <circle cx="75" cy="105" r="5.5" fill="#059669" />

                    <circle cx="465" cy="110" r="14" fill="rgba(234,88,12,0.14)" className="er-pulse-ring" />
                    <circle cx="465" cy="110" r="5.5" fill="#ea580c" />

                    <circle cx="445" cy="265" r="14" fill="rgba(5,150,105,0.14)" className="er-pulse-ring" />
                    <circle cx="445" cy="265" r="5.5" fill="#059669" />
                  </g>
                </svg>

                {/* Top Floating Label */}
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.35rem 0.8rem',
                    borderRadius: '50px',
                    background: 'rgba(255, 255, 255, 0.92)',
                    border: '1px solid rgba(24, 24, 27, 0.1)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: '#18181b',
                    boxShadow: '0 4px 12px rgba(24,24,27,0.06)'
                  }}>
                    <FaMapMarkerAlt size={12} style={{ color: '#ea580c' }} />
                    <span>Pan-India Freight Network</span>
                  </span>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.35rem 0.8rem',
                    borderRadius: '50px',
                    background: 'rgba(5, 150, 105, 0.1)',
                    color: '#059669',
                    fontSize: '0.74rem',
                    fontWeight: 700
                  }}>
                    <span className="er-live-dot" />
                    <span>Real-Time Dispatch</span>
                  </span>
                </div>

                {/* Centerpiece Animated EasyRoute Emblem */}
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2.25rem 0' }}>
                  <div className="er-float-card" style={{
                    background: 'rgba(255, 255, 255, 0.96)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '20px',
                    padding: '1.5rem 2.25rem',
                    border: '1px solid rgba(24, 24, 27, 0.1)',
                    boxShadow: '0 20px 44px -12px rgba(24, 24, 27, 0.18)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    gap: '0.65rem'
                  }}>
                    <img
                      src={logo}
                      alt="EasyRoute Logo"
                      style={{ width: 68, height: 68, objectFit: 'contain', borderRadius: '14px' }}
                    />
                    <div style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#18181b', lineHeight: 1.1 }}>
                      Easy<span style={{ color: '#ea580c' }}>Route</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#71717a' }}>
                      Express · Surface · Consolidation
                    </div>
                  </div>
                </div>

                {/* Bottom Floating Highlights */}
                <div style={{ position: 'relative', zIndex: 2, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem' }}>
                  <div className="er-float-chip-1" style={{
                    background: 'rgba(255,255,255,0.94)',
                    border: '1px solid rgba(24,24,27,0.08)',
                    borderRadius: '12px',
                    padding: '0.65rem 0.5rem',
                    textAlign: 'center',
                    boxShadow: '0 6px 16px rgba(24,24,27,0.06)'
                  }}>
                    <FaLayerGroup size={15} style={{ color: '#ea580c', marginBottom: '0.2rem' }} />
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#18181b' }}>Smart Pooling</div>
                  </div>
                  <div className="er-float-chip-2" style={{
                    background: 'rgba(255,255,255,0.94)',
                    border: '1px solid rgba(24,24,27,0.08)',
                    borderRadius: '12px',
                    padding: '0.65rem 0.5rem',
                    textAlign: 'center',
                    boxShadow: '0 6px 16px rgba(24,24,27,0.06)'
                  }}>
                    <FaShieldAlt size={15} style={{ color: '#059669', marginBottom: '0.2rem' }} />
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#18181b' }}>Verified Fleet</div>
                  </div>
                  <div className="er-float-chip-3" style={{
                    background: 'rgba(255,255,255,0.94)',
                    border: '1px solid rgba(24,24,27,0.08)',
                    borderRadius: '12px',
                    padding: '0.65rem 0.5rem',
                    textAlign: 'center',
                    boxShadow: '0 6px 16px rgba(24,24,27,0.06)'
                  }}>
                    <FaLocationArrow size={15} style={{ color: '#d97706', marginBottom: '0.2rem' }} />
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#18181b' }}>Live Tracking</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING TRACK & QUICK RATE DOCK */}
      <section id="quick-dock" className="landing-dock-wrapper">
        <div className="container" style={{ maxWidth: '1060px' }}>
          <div className="landing-dock">
            <div className="landing-dock-tabs">
              <button
                type="button"
                className={`landing-dock-tab ${dockTab === 'track' ? 'active' : ''}`}
                onClick={() => setDockTab('track')}
              >
                <FaSearch size={15} style={{ color: dockTab === 'track' ? '#ea580c' : '#71717a' }} />
                <span>Track Your Shipment (Waybill / ID)</span>
              </button>
              <button
                type="button"
                className={`landing-dock-tab ${dockTab === 'quote' ? 'active' : ''}`}
                onClick={() => setDockTab('quote')}
              >
                <FaCalculator size={15} style={{ color: dockTab === 'quote' ? '#ea580c' : '#71717a' }} />
                <span>Quick Rate &amp; Pincode Estimator</span>
              </button>
            </div>

            <div style={{ padding: '1.75rem 2rem' }}>
              {dockTab === 'track' ? (
                <form onSubmit={handleTrackSubmit}>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ flex: '1 1 320px', position: 'relative' }}>
                      <FaBox size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
                      <input
                        type="text"
                        className="form-input"
                        style={{ paddingLeft: '2.6rem', background: '#faf8f5', borderColor: 'rgba(24, 24, 27, 0.14)' }}
                        placeholder="Enter Shipment ID or Tracking Reference (e.g., ER-SHP-1042)"
                        value={trackingQuery}
                        onChange={(e) => {
                          setTrackingQuery(e.target.value);
                          if (trackHint) setTrackHint('');
                        }}
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn"
                      style={{
                        background: '#18181b',
                        color: '#ffffff',
                        padding: '0.85rem 2rem',
                        fontWeight: 700
                      }}
                    >
                      <FaSearch size={14} />
                      <span>{user ? 'Open Live Tracker' : 'Sign In to Track'}</span>
                    </button>
                  </div>
                  {trackHint ? (
                    <p style={{ color: '#ef4444', fontSize: '0.84rem', marginTop: '0.65rem', marginBottom: 0 }}>{trackHint}</p>
                  ) : (
                    <p style={{ color: '#71717a', fontSize: '0.82rem', marginTop: '0.65rem', marginBottom: 0 }}>
                      Track Pending, Assigned, Picked Up, In Transit, and Delivered milestones across India.
                    </p>
                  )}
                </form>
              ) : (
                <form onSubmit={handleQuickQuote}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>Pickup Pincode</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 560001"
                        value={pickupPincode}
                        onChange={(e) => setPickupPincode(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>Delivery Pincode</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 400001"
                        value={deliveryPincode}
                        onChange={(e) => setDeliveryPincode(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>Weight (kg)</label>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        className="form-input"
                        placeholder="10"
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn"
                      disabled={quoteLoading}
                      style={{
                        background: '#18181b',
                        color: '#ffffff',
                        padding: '0.82rem 1.4rem',
                        fontWeight: 700,
                        width: '100%'
                      }}
                    >
                      {quoteLoading ? <FaSpinner size={15} /> : <FaCalculator size={14} />}
                      <span>{user ? (quoteLoading ? 'Calculating...' : 'Calculate Rate') : 'Sign In for Rate'}</span>
                    </button>
                  </div>

                  {quoteError && (
                    <p style={{ color: '#ef4444', fontSize: '0.84rem', marginTop: '0.75rem', marginBottom: 0 }}>{quoteError}</p>
                  )}

                  {quoteResult && (
                    <div style={{
                      marginTop: '1rem',
                      padding: '0.9rem 1.15rem',
                      borderRadius: '10px',
                      background: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem'
                    }}>
                      <div style={{ fontSize: '0.88rem', color: '#14532d' }}>
                        <strong>Zone:</strong> {quoteResult.zone} &nbsp;|&nbsp; <strong>Chargeable Weight:</strong> {quoteResult.chargeableWeight} kg
                        {bestOption && (
                          <> &nbsp;|&nbsp; <strong>{bestOption.courierName}:</strong> ₹{bestOption.totalAmount} (incl. GST)</>
                        )}
                      </div>
                      <Link to="/pricing-calculator" style={{ fontSize: '0.85rem', fontWeight: 700, color: '#18181b' }}>
                        Full Breakdown →
                      </Link>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE LOGISTICS SOLUTIONS */}
      <section id="solutions" style={{ padding: '5rem 0 3.5rem' }}>
        <div className="container" style={{ maxWidth: '1240px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.75rem' }}>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#ea580c', marginBottom: '0.45rem' }}>
                Business Shipping Suite
              </div>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#18181b', margin: 0 }}>
                Designed for Indian Supply Chains
              </h2>
            </div>
            <p style={{ color: '#52525b', maxWidth: '460px', margin: 0, fontSize: '0.96rem' }}>
              Consistent web and mobile workflows for SMEs, enterprise shippers, local pickup partners, and fleet operators.
            </p>
          </div>

          <div className="landing-service-grid">
            {ENTERPRISE_SERVICES.map((svc, idx) => {
              const IconComp = svc.icon;
              return (
                <div
                  key={idx}
                  style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    padding: '1.75rem',
                    border: '1px solid rgba(24, 24, 27, 0.08)',
                    boxShadow: '0 8px 24px -10px rgba(24, 24, 27, 0.07)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.25rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
                      <div style={{
                        width: 44,
                        height: 44,
                        borderRadius: '12px',
                        background: `${svc.accent}16`,
                        color: svc.accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <IconComp size={20} />
                      </div>
                      <span style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.07em', color: '#71717a' }}>
                        {svc.tag}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.12rem', fontWeight: 700, color: '#18181b', marginBottom: '0.6rem' }}>
                      {svc.title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: '#52525b', lineHeight: 1.55, margin: 0 }}>
                      {svc.desc}
                    </p>
                  </div>
                  <div style={{
                    paddingTop: '0.85rem',
                    borderTop: '1px solid rgba(24, 24, 27, 0.07)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: '#18181b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem'
                  }}>
                    <FaClock size={12} style={{ color: svc.accent }} />
                    <span>{svc.sla}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE EASYROUTE (BACKEND CMS FEATURES) */}
      <section id="calculator" style={{ background: '#ffffff', padding: '4.75rem 0', borderTop: '1px solid rgba(24, 24, 27, 0.08)', borderBottom: '1px solid rgba(24, 24, 27, 0.08)' }}>
        <div className="container" style={{ maxWidth: '1240px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.25rem' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#ea580c', marginBottom: '0.4rem' }}>
              Platform Advantages
            </div>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#18181b', marginBottom: '0.75rem' }}>
              {landingData.features?.heading}
            </h2>
            <p style={{ color: '#52525b', maxWidth: '640px', margin: '0 auto' }}>
              {landingData.features?.subheading}
            </p>
          </div>

          <div className="grid-3" style={{ gap: '1.75rem' }}>
            {featuresList.map((feature, index) => {
              const accents = ['#ea580c', '#059669', '#d97706'];
              const accent = accents[index % accents.length];
              return (
                <div
                  key={index}
                  style={{
                    background: '#faf8f5',
                    borderRadius: '16px',
                    padding: '1.85rem',
                    border: '1px solid rgba(24, 24, 27, 0.08)',
                    borderTop: `4px solid ${accent}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem'
                  }}
                >
                  <div style={{
                    width: 46,
                    height: 46,
                    borderRadius: '12px',
                    background: `${accent}16`,
                    color: accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {renderIcon(feature.icon, 22)}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.18rem', marginBottom: '0.5rem', fontWeight: 700, color: '#18181b' }}>
                      {feature.title}
                    </h4>
                    <p style={{ fontSize: '0.92rem', color: '#52525b', lineHeight: 1.6, margin: 0 }}>
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. HOW EASYROUTE OPERATES (4-STEP PIPELINE) */}
      <section id="how-it-works" style={{ padding: '4.75rem 0' }}>
        <div className="container" style={{ maxWidth: '1240px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.25rem' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#ea580c', marginBottom: '0.4rem' }}>
              End-to-End Execution
            </div>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#18181b', marginBottom: '0.6rem' }}>
              From Booking to Proof of Delivery
            </h2>
            <p style={{ color: '#52525b', maxWidth: '600px', margin: '0 auto' }}>
              Unified coordination across Shippers, Pickup Partners, Drivers, and Operations Control.
            </p>
          </div>

          <div className="landing-steps-grid">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  padding: '1.75rem',
                  border: '1px solid rgba(24, 24, 27, 0.08)',
                  boxShadow: '0 6px 20px -10px rgba(24, 24, 27, 0.07)'
                }}
              >
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 38,
                  height: 38,
                  borderRadius: '10px',
                  background: '#18181b',
                  color: '#fb923c',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  marginBottom: '1rem'
                }}>
                  {item.step}
                </div>
                <h4 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#18181b', marginBottom: '0.5rem' }}>
                  {item.title}
                </h4>
                <p style={{ fontSize: '0.88rem', color: '#52525b', lineHeight: 1.55, margin: 0 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PAN-INDIA HUB COVERAGE & VERIFIED FLEET (NO TRUCK PHOTOS) */}
      <section id="fleet" style={{ background: '#ffffff', padding: '5rem 0', borderTop: '1px solid rgba(24, 24, 27, 0.08)' }}>
        <div className="container" style={{ maxWidth: '1240px' }}>
          <div className="grid-2" style={{ gap: '3.5rem', alignItems: 'center' }}>
            {/* Left: Regional Indian Hub Cards */}
            <div style={{
              background: '#faf8f5',
              borderRadius: '20px',
              padding: '1.75rem',
              border: '1px solid rgba(24, 24, 27, 0.08)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ea580c', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    Pan-India Connectivity
                  </div>
                  <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.3rem', fontWeight: 800, color: '#18181b' }}>
                    Regional Consolidation Hubs
                  </h3>
                </div>
                <FaMapMarkerAlt size={22} style={{ color: '#059669' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.85rem' }}>
                {INDIAN_HUB_ZONES.map((zone, i) => (
                  <div
                    key={i}
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      padding: '1rem 1.15rem',
                      border: '1px solid rgba(24, 24, 27, 0.07)',
                      borderLeft: `4px solid ${zone.color}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#18181b' }}>{zone.region}</div>
                      <div style={{ fontSize: '0.82rem', color: '#52525b', marginTop: '0.2rem' }}>{zone.cities}</div>
                    </div>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: zone.color,
                      background: `${zone.color}14`,
                      padding: '0.28rem 0.7rem',
                      borderRadius: '50px',
                      whiteSpace: 'nowrap'
                    }}>
                      {zone.hubs}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Fleet Specifications */}
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#ea580c', marginBottom: '0.45rem' }}>
                Verified Fleet Tiers
              </div>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#18181b', marginBottom: '1rem' }}>
                {landingData.fleet?.heading}
              </h2>
              <p style={{ color: '#52525b', fontSize: '1.02rem', lineHeight: 1.65, marginBottom: '1.75rem' }}>
                {landingData.fleet?.subheading}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {fleetList.map((fleetItem, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.85rem',
                      padding: '0.9rem 1rem',
                      borderRadius: '12px',
                      background: '#faf8f5',
                      border: '1px solid rgba(24, 24, 27, 0.08)'
                    }}
                  >
                    <FaCheckCircle size={18} style={{ color: '#059669', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <span style={{ fontWeight: 700, color: '#18181b' }}>{fleetItem.title} </span>
                      <span style={{ color: '#52525b', fontSize: '0.92rem' }}>{fleetItem.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. LIGHT WARM IVORY SLA & PERFORMANCE BAND */}
      <section id="services" className="landing-kpi-band">
        <div className="container" style={{ maxWidth: '1240px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#ea580c', marginBottom: '0.45rem' }}>
              Service Reliability
            </div>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#18181b', marginBottom: '0.75rem' }}>
              {landingData.stats?.heading}
            </h2>
            <p style={{ color: '#52525b', maxWidth: '600px', margin: '0 auto' }}>
              {landingData.stats?.subheading}
            </p>
          </div>

          <div className="grid-3" style={{ gap: '1.75rem' }}>
            {statsList.map((stat, index) => {
              const accents = ['#ea580c', '#059669', '#d97706'];
              const accent = accents[index % accents.length];
              return (
                <div
                  key={index}
                  style={{
                    background: '#ffffff',
                    border: '1px solid rgba(24, 24, 27, 0.08)',
                    borderTop: `4px solid ${accent}`,
                    borderRadius: '16px',
                    padding: '2.25rem 1.75rem',
                    textAlign: 'center',
                    boxShadow: '0 10px 28px -12px rgba(24, 24, 27, 0.08)'
                  }}
                >
                  {renderIcon(stat.icon, 30, { color: accent, marginBottom: '1rem' })}
                  <h3 style={{ fontSize: '2.65rem', fontWeight: 800, color: '#18181b', marginBottom: '0.4rem' }}>
                    {stat.value}
                  </h3>
                  <h4 style={{ fontWeight: 700, color: accent, marginBottom: '0.65rem', fontSize: '1.05rem' }}>
                    {stat.label}
                  </h4>
                  <p style={{ fontSize: '0.9rem', color: '#52525b', lineHeight: 1.55, margin: 0 }}>
                    {stat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. SHIPPER & FLEET PARTNER ONBOARDING CTA */}
      <section style={{ padding: '4.5rem 0', background: '#faf8f5' }}>
        <div className="container" style={{ maxWidth: '1240px' }}>
          <div className="landing-cta-grid">
            <div style={{
              background: '#ffffff',
              borderRadius: '18px',
              padding: '2.25rem',
              border: '1px solid rgba(24, 24, 27, 0.08)',
              borderTop: '4px solid #ea580c',
              boxShadow: '0 10px 30px -12px rgba(24, 24, 27, 0.08)'
            }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.07em', color: '#ea580c', textTransform: 'uppercase' }}>
                For Indian Businesses &amp; Shippers
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#18181b', margin: '0.5rem 0 0.75rem' }}>
                Book Consolidated Cargo Online
              </h3>
              <p style={{ color: '#52525b', fontSize: '0.94rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                Transparent INR pricing, Razorpay/UPI checkout or COD, GST invoices, and hub-consolidated savings across web &amp; mobile.
              </p>
              <Link to={user ? getDashboardRoute(user.role) : '/register'} className="btn" style={{ padding: '0.8rem 1.6rem', background: '#ea580c', color: '#ffffff', fontWeight: 700 }}>
                <span>{user ? 'Open Shipper Portal' : 'Create Shipper Account'}</span>
                <FaArrowRight size={14} />
              </Link>
            </div>

            <div style={{
              background: '#ffffff',
              color: '#18181b',
              borderRadius: '18px',
              padding: '2.25rem',
              border: '1px solid rgba(24, 24, 27, 0.08)',
              borderTop: '4px solid #059669',
              boxShadow: '0 10px 30px -12px rgba(24, 24, 27, 0.08)'
            }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.07em', color: '#059669', textTransform: 'uppercase' }}>
                For Fleet Owners &amp; Pickup Partners
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#18181b', margin: '0.5rem 0 0.75rem' }}>
                Attach Your Verified Vehicles
              </h3>
              <p style={{ color: '#52525b', fontSize: '0.94rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                Onboard your commercial vehicles or 2-wheeler pickup fleet, accept verified route dispatches, and track instant payouts.
              </p>
              <Link
                to={user ? getDashboardRoute(user.role) : '/register'}
                className="btn"
                style={{
                  padding: '0.8rem 1.6rem',
                  background: '#059669',
                  color: '#ffffff',
                  fontWeight: 700
                }}
              >
                <span>{user ? 'Open Fleet Portal' : 'Join as Fleet Partner'}</span>
                <FaArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes erFlow {
          from { stroke-dashoffset: 44; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes erFlowRev {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: 40; }
        }
        @keyframes erFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes erPulse {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50% { transform: scale(1.25); opacity: 0.25; }
        }
        .er-flow-line {
          animation: erFlow 1.6s linear infinite;
        }
        .er-flow-line-reverse {
          animation: erFlowRev 1.9s linear infinite;
        }
        .er-float-card {
          animation: erFloat 4.2s ease-in-out infinite;
        }
        .er-float-chip-1 {
          animation: erFloat 4.5s ease-in-out infinite;
        }
        .er-float-chip-2 {
          animation: erFloat 4.5s ease-in-out 0.6s infinite;
        }
        .er-float-chip-3 {
          animation: erFloat 4.5s ease-in-out 1.2s infinite;
        }
        .er-pulse-ring {
          transform-box: fill-box;
          transform-origin: center;
          animation: erPulse 2.4s ease-in-out infinite;
        }
        .er-live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #059669;
          box-shadow: 0 0 0 4px rgba(5, 150, 105, 0.2);
          animation: erPulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Landing;
