import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { FaHeadset, FaPlus, FaSpinner, FaTimes, FaCheck, FaShieldAlt } from 'react-icons/fa';

const SupportDashboard = () => {
  const { user } = useContext(AuthContext);

  const [toast, setToast] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loadingTicketDetail, setLoadingTicketDetail] = useState(false);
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

  const handleViewFullTicket = async (ticket) => {
    setSelectedTicket(ticket);
    setLoadingTicketDetail(true);
    try {
      const res = await api.get(`/tickets/${ticket.id}`);
      if (res.data?.data) {
        setSelectedTicket(res.data.data);
      }
    } catch {
      // Keep fallback data from list
    } finally {
      setLoadingTicketDetail(false);
    }
  };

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
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>{toast.type === 'success' ? <FaCheck size={14} /> : <FaTimes size={14} />}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Dashboard header */}
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="dashboard-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span>Help &amp; Support</span>
            <FaHeadset size={24} style={{ color: 'var(--color-primary)' }} />
          </h1>
          <p className="dashboard-subtitle">
            Need assistance, {user?.name.split(' ')[0] || 'there'}? Raise a ticket and our admins will help you.
          </p>
          {user?.userCode && (
            <div style={{
              display: 'inline-block',
              marginTop: '0.4rem',
              padding: '0.25rem 0.75rem',
              borderRadius: 50,
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              fontWeight: 700,
              background: 'rgba(99,102,241,0.12)',
              color: '#4f46e5',
              border: '1px solid rgba(99,102,241,0.25)'
            }}>
              Your Platform User ID: {user.userCode}
            </div>
          )}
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
                <option value="PAYMENT">Payment / Earnings</option>
                <option value="SHIPMENT">Shipment / Job Issue</option>
                <option value="VEHICLE">Vehicle / Registration</option>
                <option value="OTHER">Other</option>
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
                  OPEN: 'Open',
                  IN_PROGRESS: 'In Progress',
                  RESOLVED: 'Resolved',
                  CLOSED: 'Closed',
                }[ticket.status] || ticket.status;
                return (
                  <div
                    key={ticket.id}
                    onClick={() => handleViewFullTicket(ticket)}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderLeft: `4px solid ${statusColor}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '1.25rem',
                      background: 'var(--bg-dark)',
                      cursor: 'pointer',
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
                          #{ticket.id?.substring(0, 8)} · {ticket.category} {ticket.raisedByUserCode ? `· User: ${ticket.raisedByUserCode}` : ''}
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
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                          }}
                        >
                          <FaShieldAlt size={13} />
                          <span>Admin Reply:</span>
                        </p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                          {ticket.adminReply}
                        </p>
                      </div>
                    )}
                    <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.6rem', marginBottom: 0 }}>
                      Raised on: {new Date(ticket.createdAt).toLocaleString('en-IN')} · <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Click to view full ticket</span>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Full Ticket Detail Modal */}
      {selectedTicket && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === 'modal-overlay') setSelectedTicket(null); }}>
          <div className="modal-content" style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0 }}>{selectedTicket.subject}</h3>
                <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Ticket #{selectedTicket.id}
                </span>
              </div>
              <button className="icon-btn" onClick={() => setSelectedTicket(null)}><FaTimes /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {loadingTicketDetail && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Refreshing ticket details…</div>
              )}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {selectedTicket.raisedByUserCode && (
                  <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: 50, background: 'rgba(99,102,241,0.12)', color: '#4f46e5' }}>
                    User ID: {selectedTicket.raisedByUserCode}
                  </span>
                )}
                <span style={{ fontSize: '0.78rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: 50, background: 'rgba(59,130,246,0.12)', color: '#3b82f6' }}>
                  {selectedTicket.status}
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Category: {selectedTicket.category}
                </span>
              </div>
              <div style={{ padding: '0.9rem', borderRadius: 'var(--radius-sm)', background: 'rgba(0,0,0,0.05)', lineHeight: 1.6, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                {selectedTicket.description}
              </div>
              {selectedTicket.adminReply && (
                <div style={{ padding: '0.9rem', borderRadius: 'var(--radius-sm)', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#10b981', marginBottom: '0.35rem' }}>Admin Reply</div>
                  <div style={{ fontSize: '0.9rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{selectedTicket.adminReply}</div>
                </div>
              )}
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Raised on: {new Date(selectedTicket.createdAt).toLocaleString('en-IN')}
                {selectedTicket.updatedAt ? ` · Updated: ${new Date(selectedTicket.updatedAt).toLocaleString('en-IN')}` : ''}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportDashboard;
