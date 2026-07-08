import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { FaHeadset, FaPlus, FaSpinner } from 'react-icons/fa';

const SupportDashboard = () => {
  const { user } = useContext(AuthContext);

  const [toast, setToast] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketCategory, setTicketCategory] = useState('OTHER');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketError, setTicketError] = useState('');
  const [loading, setLoading] = useState(true);

  // ── Toast helper ─────────────────────────────────────────────────────────────
  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchMyTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tickets/mine');
      setTickets(res.data?.data || []);
    } catch (err) {
      // non-fatal
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const handleRaiseTicket = async (e) => {
    e.preventDefault();
    setTicketError('');
    if (!ticketSubject.trim() || !ticketDesc.trim()) {
      setTicketError('Subject and description are required.');
      return;
    }
    setTicketSubmitting(true);
    try {
      await api.post('/tickets', {
        subject: ticketSubject,
        description: ticketDesc,
        category: ticketCategory,
      });
      showToast('success', 'Support ticket raised successfully!');
      setTicketSubject('');
      setTicketDesc('');
      setTicketCategory('OTHER');
      fetchMyTickets();
    } catch (err) {
      setTicketError(err.message || 'Failed to raise ticket');
    } finally {
      setTicketSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: '1rem' }}>
        <FaSpinner size={40} style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Loading your tickets…</p>
      </div>
    );
  }

  return (
    <div className="dashboard-main-content" style={{ margin: '0 auto' }}>
      {/* Toast notifications */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            <span style={{ fontSize: '1.1rem' }}>{toast.type === 'success' ? '✓' : '✗'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Dashboard header */}
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="dashboard-title">
            Help & Support <span style={{ fontSize: '1.5rem' }}>🎧</span>
          </h1>
          <p className="dashboard-subtitle">
            Need assistance, {user?.name.split(' ')[0] || 'there'}? Raise a ticket and our admins will help you.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', alignItems: 'start' }}>
        {/* Raise Ticket Form */}
        <div className="glass-card">
          <h3 className="form-section-title">
            <FaPlus size={18} style={{ color: '#6366f1' }} />
            <span>Raise a Support Ticket</span>
          </h3>
          {ticketError && (
            <div
              style={{
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#ef4444',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1rem',
                fontSize: '0.88rem',
              }}
            >
              {ticketError}
            </div>
          )}
          <form onSubmit={handleRaiseTicket}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value)}
              >
                <option value="PAYMENT">💳 Payment / Earnings</option>
                <option value="SHIPMENT">📦 Shipment / Job Issue</option>
                <option value="VEHICLE">🚛 Vehicle / Registration</option>
                <option value="OTHER">❓ Other</option>
              </select>
            </div>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Subject *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Brief description of your issue"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                required
              />
            </div>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Detailed Description *</label>
              <textarea
                className="form-input"
                rows={5}
                style={{ resize: 'vertical', lineHeight: 1.6 }}
                placeholder="Describe your issue in detail…"
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem', marginTop: '1.5rem' }}
              disabled={ticketSubmitting}
            >
              {ticketSubmitting ? (
                <><FaSpinner size={16} style={{ marginRight: 8, animation: 'spin 1s linear infinite' }} />Submitting…</>
              ) : (
                <><FaHeadset size={16} style={{ marginRight: 8 }} />Submit Ticket</>
              )}
            </button>
          </form>
        </div>

        {/* My Tickets List */}
        <div className="glass-card">
          <h3 className="form-section-title">
            <FaHeadset size={18} style={{ color: '#6366f1' }} />
            <span>My Tickets ({tickets.length})</span>
          </h3>

          {tickets.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
              <FaHeadset size={40} style={{ marginBottom: '0.75rem', opacity: 0.3 }} />
              <p>No tickets raised yet. Use the form to get help.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '600px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {tickets.map((ticket) => {
                const statusColor = {
                  OPEN: '#3b82f6',
                  IN_PROGRESS: '#f59e0b',
                  RESOLVED: '#10b981',
                  CLOSED: '#6b7280',
                }[ticket.status] || '#6b7280';
                const statusLabel = {
                  OPEN: '🟦 Open',
                  IN_PROGRESS: '🟡 In Progress',
                  RESOLVED: '✅ Resolved',
                  CLOSED: '⬛ Closed',
                }[ticket.status] || ticket.status;
                return (
                  <div
                    key={ticket.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderLeft: `4px solid ${statusColor}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '1.25rem',
                      background: 'var(--bg-dark)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontFamily: 'monospace',
                            color: 'var(--text-muted)',
                            display: 'block',
                            marginBottom: '0.2rem',
                          }}
                        >
                          #{ticket.id?.substring(0, 8)} · {ticket.category}
                        </span>
                        <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{ticket.subject}</strong>
                      </div>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: statusColor,
                          background: `${statusColor}18`,
                          padding: '0.25rem 0.65rem',
                          borderRadius: 50,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.5rem 0', lineHeight: 1.6 }}>
                      {ticket.description}
                    </p>
                    {ticket.adminReply && (
                      <div
                        style={{
                          marginTop: '0.75rem',
                          padding: '0.75rem 1rem',
                          background: 'rgba(16,185,129,0.07)',
                          border: '1px solid rgba(16,185,129,0.2)',
                          borderRadius: 'var(--radius-sm)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#10b981',
                            marginBottom: '0.3rem',
                          }}
                        >
                          🛡 Admin Reply:
                        </p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                          {ticket.adminReply}
                        </p>
                      </div>
                    )}
                    <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.6rem', marginBottom: 0 }}>
                      Raised on: {new Date(ticket.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupportDashboard;
