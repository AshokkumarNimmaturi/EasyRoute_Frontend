import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaArrowRight, FaLocationArrow, FaLayerGroup, FaMapMarkerAlt, FaTachometerAlt, FaAward, FaCheckCircle } from 'react-icons/fa';
import axios from 'axios';
import logisticsTruckHero from '../assets/logistics_truck_hero.png';
import freightCarrierVan from '../assets/freight_carrier_van.png';

const Landing = () => {
  const [landingData, setLandingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_V2_URL}/metadata/ui-config/LANDING_PAGE_DATA`);
        // Backend returns JSON string
        const parsedData = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
        setLandingData(parsedData);
      } catch (err) {
        console.error("Failed to load landing page data", err);
        setError("Failed to load content.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  if (loading) {
    return (
      <div style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !landingData) {
    return (
      <div style={{ minHeight: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Error loading content.</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 80px)', padding: '3rem 1rem', display: 'flex', flexDirection: 'column', gap: '5rem' }}>
      
      {/* Hero Section */}
      <div className="container" style={{ maxWidth: '1200px' }}>
        <div className="grid-2" style={{ gap: '3rem', alignItems: 'center' }}>
          
          {/* Hero Copy */}
          <div style={{ animation: 'fadeInUp 0.6s ease-out' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              background: 'var(--color-primary-glow)',
              borderRadius: '50px',
              marginBottom: '1.5rem',
              border: '1px solid var(--border-light)'
            }}>
              <FaAward size={16} style={{ color: 'var(--color-primary)' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {landingData.hero.badge}
              </span>
            </div>
            
            <h1 style={{ fontSize: '3.6rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.5rem', color: 'var(--text-primary)' }} 
                dangerouslySetInnerHTML={{ __html: landingData.hero.title }}>
            </h1>
            
            <p style={{ 
              color: 'var(--text-secondary)', 
              fontSize: '1.15rem', 
              lineHeight: 1.6, 
              marginBottom: '2.5rem',
              maxWidth: '600px'
            }}>
              {landingData.hero.subtitle}
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}>
                <span>Get Started</span>
                <FaArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}>
                <span>Client Portal Sign In</span>
              </Link>
            </div>
          </div>

          {/* Hero Image Block */}
          <div style={{
            position: 'relative',
            animation: 'fadeInUp 0.8s ease-out',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <div style={{
              position: 'absolute',
              top: '-15px',
              left: '-15px',
              width: '100%',
              height: '100%',
              background: 'var(--color-primary-glow)',
              borderRadius: 'var(--radius-lg)',
              zIndex: 1
            }}></div>
            <img 
              src={logisticsTruckHero} 
              alt="Hero Truck" 
              style={{
                width: '100%',
                maxHeight: '440px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 2,
                position: 'relative',
                border: '1px solid var(--border-light)'
              }} 
            />
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div id="calculator" style={{ background: 'rgba(0, 0, 0, 0.01)', padding: '5rem 0', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '1200px' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '0.75rem' }}>{landingData.features.heading}</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
              {landingData.features.subheading}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            
            {landingData.features.list.map((feature, index) => {
              const bgColors = ['var(--color-primary-glow)', 'var(--color-secondary-glow)', 'rgba(255, 120, 0, 0.1)'];
              const iconColors = ['var(--color-primary)', 'var(--color-secondary)', 'var(--color-accent)'];
              
              return (
                <div key={index} className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ 
                    background: bgColors[index % bgColors.length], 
                    color: iconColors[index % iconColors.length],
                    padding: '0.75rem',
                    borderRadius: '12px',
                    display: 'flex'
                  }}>
                    {renderIcon(feature.icon, 24)}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 700 }}>{feature.title}</h4>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}

          </div>
        </div>
      </div>

      {/* Fleet & Services Section */}
      <div id="fleet" className="container" style={{ maxWidth: '1200px' }}>
        <div className="grid-2" style={{ gap: '4rem', alignItems: 'center' }}>
          
          {/* Left: Images & Graphic */}
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute',
              bottom: '-15px',
              right: '-15px',
              width: '100%',
              height: '100%',
              background: 'var(--color-secondary-glow)',
              borderRadius: 'var(--radius-lg)',
              zIndex: 1
            }}></div>
            <img 
              src={freightCarrierVan} 
              alt="Delivery Fleet" 
              style={{
                width: '100%',
                maxHeight: '400px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 2,
                position: 'relative',
                border: '1px solid var(--border-light)'
              }}
            />
          </div>

          {/* Right: Fleet Copy */}
          <div>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '1.25rem' }}>{landingData.fleet.heading}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              {landingData.fleet.subheading}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {landingData.fleet.list.map((fleetItem, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FaCheckCircle size={20} style={{ color: '#00e664', flexShrink: 0 }} />
                  <span style={{ fontWeight: 600 }}>{fleetItem.title}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{fleetItem.desc}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Trust & Quality Statistics */}
      <div id="services" style={{ background: 'rgba(0, 0, 0, 0.01)', padding: '5rem 0', borderTop: '1px solid var(--border-light)' }}>
        <div className="container" style={{ maxWidth: '1200px' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '0.75rem' }}>{landingData.stats.heading}</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
              {landingData.stats.subheading}
            </p>
          </div>

          <div className="grid-3" style={{ gap: '2rem' }}>
            {landingData.stats.list.map((stat, index) => {
              const borderColors = ['var(--color-primary)', 'var(--color-secondary)', '#00e664'];
              return (
                <div key={index} className="glass-card" style={{ padding: '2rem', textAlign: 'center', borderTop: `4px solid ${borderColors[index % borderColors.length]}` }}>
                  {renderIcon(stat.icon, 32, { color: borderColors[index % borderColors.length], marginBottom: '1.25rem' })}
                  <h3 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>{stat.value}</h3>
                  <h4 style={{ fontWeight: 700, marginBottom: '0.75rem' }}>{stat.label}</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {stat.desc}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Landing;
