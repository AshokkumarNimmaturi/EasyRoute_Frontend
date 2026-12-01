import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { FaUser, FaUsers, FaEye, FaQuestionCircle, FaClock, FaPhone, FaEdit, FaArrowRight, FaSpinner, FaCalendarAlt, FaLayerGroup, FaChartLine, FaSearch, FaShieldVirus, FaBox, FaCheck, FaInfoCircle, FaExclamationCircle, FaTruck, FaTimes, FaShieldAlt, FaCheckCircle, FaEnvelope, FaDollarSign, FaBan, FaUnlock, FaCodeBranch, FaSyncAlt, FaExternalLinkAlt, FaHeadset, FaReply } from 'react-icons/fa';
import Profile from './Profile';
import axios from 'axios';
const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  // Navigation Tabs: 'metrics' | 'profile' | 'users' | 'trucks' | 'fleet' | 'pairings' | 'track' | 'logs'
  const [activeTab, setActiveTab] = useState('metrics');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes('profile')) setActiveTab('profile');
    else if (path.includes('users')) setActiveTab('users');
    else if (path.includes('trucks')) setActiveTab('trucks');
    else if (path.includes('fleet')) setActiveTab('fleet');
    else if (path.includes('pairings')) setActiveTab('pairings');
    else if (path.includes('track')) setActiveTab('track');
    else if (path.includes('logs')) setActiveTab('logs');
    else if (path.includes('support')) setActiveTab('support');
    else if (path.includes('rates')) setActiveTab('rates');
    else if (path.includes('versions')) setActiveTab('versions');
    else if (path.includes('notifications')) setActiveTab('notifications');
    else setActiveTab('metrics');
  }, [location.pathname]);
  
  // Data States
  const [summary, setSummary] = useState(null);
  const [appVersions, setAppVersions] = useState([]);
  const [versionControlInfo, setVersionControlInfo] = useState(null);
  const [newVersionForm, setNewVersionForm] = useState({ platform: 'WEB', versionNumber: '', apiVersion: 'V2', status: 'ACTIVE', isMandatoryUpdate: false });
  const [users, setUsers] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [pendingTrucks, setPendingTrucks] = useState([]);
  const [pendingShipments, setPendingShipments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [allShipments, setAllShipments] = useState([]);
  const [globalRates, setGlobalRates] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);

  // Support Ticket reply state
  const [ticketReplyMap, setTicketReplyMap] = useState({});
  const [ticketStatusMap, setTicketStatusMap] = useState({});
  const [ticketReplyLoading, setTicketReplyLoading] = useState({});

  // FaSearch/Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');
  
  // Fleet FaSearch/Filters
  const [fleetSearch, setFleetSearch] = useState('');
  const [fleetTypeFilter, setFleetTypeFilter] = useState('');
  const [fleetVerifiedFilter, setFleetVerifiedFilter] = useState('');

  // Shipment Tracker FaSearch/Filters
  const [shipmentSearch, setShipmentSearch] = useState('');
  const [shipmentStatusFilter, setShipmentStatusFilter] = useState('');

  // Loading & Action states
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Consolidation / Pairing States
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [consolidationCandidates, setConsolidationCandidates] = useState([]);
  const [selectedConsolidationIds, setSelectedConsolidationIds] = useState([]);
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [loadingConsolidation, setLoadingConsolidation] = useState(false);
  const [routeSearch, setRouteSearch] = useState('');

  // Modal notes states
  const [openVerifyModal, setOpenVerifyModal] = useState(null);
  const [verifyNotes, setVerifyNotes] = useState('');
  const [openSuspendModal, setOpenSuspendModal] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  // Shipment Detail & Override states
  const [selectedDetailedShipment, setSelectedDetailedShipment] = useState(null);
  const [statusOverrideTarget, setStatusOverrideTarget] = useState('');
  const [cancellationReasonText, setCancellationReasonText] = useState('');

  // Notification Config States
  const [notificationConfig, setNotificationConfig] = useState(null);
  const [notificationSaving, setNotificationSaving] = useState(false);

  // Force Notify State
  const [openForceNotifyModal, setOpenForceNotifyModal] = useState(false);
  const [forceNotifyTarget, setForceNotifyTarget] = useState('ALL');
  const [forceNotifyUserId, setForceNotifyUserId] = useState('');
  const [forceNotifySubject, setForceNotifySubject] = useState('');
  const [forceNotifyMessage, setForceNotifyMessage] = useState('');

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Summary Metrics
      const summaryRes = await api.get('/admin/dashboard');
      setSummary(summaryRes.data.data);

      // 2. Fetch FaUsers
      const usersRes = await api.get('/admin/users');
      setUsers(usersRes.data.data || []);

      // 3. Fetch Pending Trucks
      const pendingTrucksRes = await api.get('/admin/trucks/pending');
      setPendingTrucks(pendingTrucksRes.data.data || []);

      // 4. Fetch All Trucks
      const trucksRes = await api.get('/admin/trucks/all');
      setTrucks(trucksRes.data.data || []);

      // 5. Fetch Pending Shipments
      const shipmentsRes = await api.get('/shipments?status=PENDING');
      setPendingShipments(shipmentsRes.data.data || []);

      // 6. Fetch Audit Logs
      const logsRes = await api.get('/admin/audit-logs');
      setAuditLogs(logsRes.data.data || []);

      // 7. Fetch All Shipments
      const allShipmentsRes = await api.get('/shipments');
      setAllShipments(allShipmentsRes.data.data || []);
      
      // 8. Fetch Global Rates
      const ratesRes = await api.get('/rates/global');
      setGlobalRates(ratesRes.data || []);

      // 9. Fetch Support Tickets
      const ticketsRes = await api.get('/tickets/admin/all');
      setSupportTickets(ticketsRes.data.data || []);
      
      // 10. Fetch App Versions
      const versionsRes = await api.get('/admin/versions');
      setAppVersions(versionsRes.data || []);
      
      // 11. Fetch Version Control UI Metadata
      try {
        const vcInfoRes = await axios.get(`${import.meta.env.VITE_API_V2_URL}/metadata/ui-config/VERSION_CONTROL_INFO`);
        const parsedVcInfo = typeof vcInfoRes.data === 'string' ? JSON.parse(vcInfoRes.data) : vcInfoRes.data;
        setVersionControlInfo(parsedVcInfo);
      } catch (vcErr) {
        console.warn("Could not fetch version control info", vcErr);
      }

      // 12. Fetch Notification Service Config
      try {
        const notifRes = await api.get('/notifications/config');
        setNotificationConfig(notifRes.data);
      } catch (notifErr) {
        console.warn("Could not fetch notification config", notifErr);
      }

    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'Unknown error';
      showToast('error', `Failed to retrieve administrative data: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleForceNotify = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.post('/admin/notify/force', {
        target: forceNotifyTarget,
        userId: forceNotifyTarget === 'INDIVIDUAL' ? forceNotifyUserId : null,
        subject: forceNotifySubject,
        message: forceNotifyMessage
      });
      showToast('success', 'Force notification dispatched successfully!');
      setOpenForceNotifyModal(false);
      setForceNotifySubject('');
      setForceNotifyMessage('');
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Failed to dispatch notification');
    } finally {
      setActionLoading(false);
    }
  };

  // Status Override handler
  const handleOverrideShipmentStatus = async (shipmentId) => {
    if (!statusOverrideTarget) {
      showToast('error', 'Please select a status to override');
      return;
    }
    setActionLoading(true);
    try {
      await api.put(`/shipments/${shipmentId}/status`, {
        status: statusOverrideTarget,
        cancellationReason: statusOverrideTarget === 'CANCELLED' ? cancellationReasonText || 'Override by Admin' : ''
      });
      showToast('success', `Shipment status successfully updated to ${statusOverrideTarget}`);
      setSelectedDetailedShipment(null);
      setStatusOverrideTarget('');
      setCancellationReasonText('');
      fetchDashboardData();
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Status override failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateVersion = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.post('/admin/versions', newVersionForm);
      showToast('success', 'New App Version created successfully');
      setNewVersionForm({ platform: 'WEB', versionNumber: '', apiVersion: 'V2', status: 'ACTIVE', isMandatoryUpdate: false });
      fetchDashboardData();
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Failed to create app version');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateVersionStatus = async (id, status) => {
    setActionLoading(true);
    try {
      await api.put(`/admin/versions/${id}/status?status=${status}`);
      showToast('success', `Version status updated to ${status}`);
      fetchDashboardData();
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Failed to update version status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateRate = async (rateId, payload) => {
    setActionLoading(true);
    try {
      await api.put(`/rates/${rateId}`, payload);
      showToast('success', 'Rate card updated successfully');
      fetchDashboardData();
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Failed to update rate card');
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Suspend/Reinstate FaUser Action
  const handleSuspendUser = async () => {
    if (!openSuspendModal) return;
    const { userObj, suspend } = openSuspendModal;

    if (suspend && !suspendReason.trim()) {
      showToast('error', 'Please provide a suspension reason');
      return;
    }

    setActionLoading(true);
    try {
      await api.put(`/admin/users/${userObj.id}/suspend`, {
        suspend,
        reason: suspend ? suspendReason : 'Reinstated by admin'
      });
      showToast('success', suspend ? 'User suspended successfully' : 'User account reinstated');
      setOpenSuspendModal(null);
      setSuspendReason('');
      fetchDashboardData();
    } catch (err) {
      showToast('error', err.message || 'Operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  // Verify FaTruck Action
  const handleVerifyTruck = async (approve) => {
    if (!openVerifyModal) return;
    const truckId = openVerifyModal.id;

    setActionLoading(true);
    try {
      await api.put(`/admin/trucks/${truckId}/verify`, {
        verify: approve,
        notes: verifyNotes || (approve ? 'Verified and Approved' : 'Rejected verification')
      });
      showToast('success', approve ? 'Truck approved' : 'Truck rejected');
      setOpenVerifyModal(null);
      setVerifyNotes('');
      fetchDashboardData();
    } catch (err) {
      showToast('error', err.message || 'Operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  // Select shipment for pairing & find consolidation candidates
  const handleSelectPairing = async (shipment) => {
    setSelectedShipment(shipment);
    setSelectedConsolidationIds([]);
    setConsolidationCandidates([]);
    setSelectedTruckId('');
    setRouteSearch(shipment.pickupCity || shipment.pickupAddress || '');
    
    setLoadingConsolidation(true);
    try {
      const res = await api.get(`/shipments/${shipment.id}/consolidation`);
      setConsolidationCandidates(res.data.data || []);
    } catch (err) {
      showToast('error', 'Error loading consolidation candidates');
    } finally {
      setLoadingConsolidation(false);
    }
  };

  // Perform Pairing Assignment
  const handleAssignPairing = async () => {
    if (!selectedTruckId) {
      showToast('error', 'Please select a vehicle to assign');
      return;
    }

    setActionLoading(true);
    try {
      if (selectedConsolidationIds.length > 0) {
        // Bulk Assign (Consolidated Batch)
        const shipmentIds = [selectedShipment.id, ...selectedConsolidationIds];
        await api.put('/admin/shipments/bulk-assign', {
          shipmentIds,
          truckId: selectedTruckId
        });
        showToast('success', 'Consolidated batch assigned successfully');
      } else {
        // Single Assign
        await api.put(`/admin/shipments/${selectedShipment.id}/assign`, {
          truckId: selectedTruckId
        });
        showToast('success', 'Truck assigned to shipment successfully');
      }
      setSelectedShipment(null);
      setSelectedConsolidationIds([]);
      setSelectedTruckId('');
      fetchDashboardData();
    } catch (err) {
      showToast('error', err.message || 'Assignment failed');
    } finally {
      setActionLoading(false);
    }
  };

  const toggleConsolidationSelection = (id) => {
    if (selectedConsolidationIds.includes(id)) {
      setSelectedConsolidationIds(selectedConsolidationIds.filter(x => x !== id));
    } else {
      setSelectedConsolidationIds([...selectedConsolidationIds, id]);
    }
  };

  // Filter users based on input
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter ? u.role === userRoleFilter : true;
    return matchesSearch && matchesRole;
  });

  // Filter verified, available trucks for pairing
  const availableTrucks = trucks.filter(t => (t.verified ?? t.isVerified) && (t.available ?? t.isAvailable));

  // Filter fleet registry
  const filteredFleet = trucks.filter(truck => {
    const matchesSearch = (truck.registrationNumber || '').toLowerCase().includes(fleetSearch.toLowerCase()) || 
                          (truck.ownerName || '').toLowerCase().includes(fleetSearch.toLowerCase());
    const matchesType = fleetTypeFilter ? truck.truckType === fleetTypeFilter : true;
    
    let matchesVerified = true;
    const isTruckVerified = truck.verified ?? truck.isVerified;
    if (fleetVerifiedFilter === 'verified') {
      matchesVerified = isTruckVerified;
    } else if (fleetVerifiedFilter === 'unverified') {
      matchesVerified = !isTruckVerified;
    }
    
    return matchesSearch && matchesType && matchesVerified;
  });

  // Filter shipments tracker
  const filteredShipments = allShipments.filter(ship => {
    const matchesSearch = ship.id.toLowerCase().includes(shipmentSearch.toLowerCase()) || 
                          ship.pickupCity.toLowerCase().includes(shipmentSearch.toLowerCase()) || 
                          ship.dropCity.toLowerCase().includes(shipmentSearch.toLowerCase()) || 
                          (ship.customerName && ship.customerName.toLowerCase().includes(shipmentSearch.toLowerCase())) ||
                          (ship.customerPhone && ship.customerPhone.toLowerCase().includes(shipmentSearch.toLowerCase()));
    
    const matchesStatus = shipmentStatusFilter ? ship.status === shipmentStatusFilter : true;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 70px)', background: 'var(--bg-dark)' }}>
      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            <span style={{ fontSize: '1.2rem' }}>
              {toast.type === 'success' ? '✓' : '✗'}
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="dashboard-main-content">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Platform Operations Board</h1>
            <p className="dashboard-subtitle">Suspend profiles, verify haulage documents, and consolidated route assignments</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" onClick={() => setOpenForceNotifyModal(true)}>
              <FaEnvelope size={16} />
              <span>Send Global Message</span>
            </button>
            <button className="btn btn-secondary" onClick={fetchDashboardData} disabled={loading}>
              <FaSyncAlt size={16} className={loading ? 'pulse-icon' : ''} />
              <span>Sync Data</span>
            </button>
          </div>
        </div>

      {loading && !summary ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '400px', gap: '1rem' }}>
          <FaSpinner size={40} className="pulse-icon" style={{ color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Compiling platform aggregates...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: METRICS */}
          {activeTab === 'metrics' && summary && (
            <div>
              {/* Financial Summary */}
              <div className="stat-grid">
                <div 
                  className="stat-card" 
                  style={{ borderLeft: '4px solid var(--color-secondary)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/track')}
                  title="View Revenue & Deliveries"
                >
                  <div className="stat-icon" style={{ background: 'var(--color-secondary-glow)', color: 'var(--color-secondary)' }}>
                    <FaDollarSign size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Total Revenue</span>
                    <div className="stat-value">₹{summary.totalRevenue.toFixed(2)}</div>
                  </div>
                </div>

                <div 
                  className="stat-card" 
                  style={{ borderLeft: '4px solid var(--color-primary)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/fleet')}
                  title="View Transporters & Fleet"
                >
                  <div className="stat-icon" style={{ background: 'var(--color-primary-glow)', color: 'var(--color-primary)' }}>
                    <FaDollarSign size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Driver Payouts</span>
                    <div className="stat-value">₹{summary.totalPayouts.toFixed(2)}</div>
                  </div>
                </div>

                <div 
                  className="stat-card" 
                  style={{ borderLeft: '4px solid var(--color-accent)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/rates')}
                  title="Manage Rate Cards"
                >
                  <div className="stat-icon" style={{ background: 'rgba(255, 120, 0, 0.15)', color: 'var(--color-accent)' }}>
                    <FaDollarSign size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Platform Profit</span>
                    <div className="stat-value">₹{summary.platformProfit.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              {/* Operations Stats */}
              <h4 style={{ margin: '2rem 0 1rem 0', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.88rem' }}>
                Delivery Log Metrics
              </h4>
              <div className="stat-grid">
                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/track')}
                  title="View All Shipments"
                >
                  <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}>
                    <FaBox size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Total Bookings</span>
                    <div className="stat-value">{summary.totalShipments}</div>
                  </div>
                </div>

                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/pairings')}
                  title="Consolidate & Assign Cargo"
                >
                  <div className="stat-icon" style={{ background: 'var(--color-primary-glow)', color: 'var(--color-primary)' }}>
                    <FaLayerGroup size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Unassigned cargo</span>
                    <div className="stat-value">{summary.pendingShipments}</div>
                  </div>
                </div>

                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/track')}
                  title="View In-Transit Deliveries"
                >
                  <div className="stat-icon" style={{ background: 'rgba(0, 230, 180, 0.1)', color: '#00e6b4' }}>
                    <FaChartLine size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Active Transits</span>
                    <div className="stat-value">{summary.activeShipments}</div>
                  </div>
                </div>

                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/track')}
                  title="View Delivered Shipments"
                >
                  <div className="stat-icon" style={{ background: 'rgba(0, 230, 100, 0.1)', color: '#00e664' }}>
                    <FaCheck size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Completed</span>
                    <div className="stat-value">{summary.completedShipments}</div>
                  </div>
                </div>
              </div>

              {/* Users & Haulage Stats */}
              <h4 style={{ margin: '2rem 0 1rem 0', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.88rem' }}>
                Registration Metrics
              </h4>
              <div className="stat-grid">
                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/users')}
                  title="Manage Platform Accounts"
                >
                  <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}>
                    <FaUsers size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Platform Accounts</span>
                    <div className="stat-value">{summary.totalUsers}</div>
                  </div>
                </div>

                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/fleet')}
                  title="View All Transporters & Fleet"
                >
                  <div className="stat-icon" style={{ background: 'var(--color-secondary-glow)', color: 'var(--color-secondary)' }}>
                    <FaUsers size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Transporters</span>
                    <div className="stat-value">{summary.totalDrivers}</div>
                  </div>
                </div>

                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/trucks')}
                  title="Review Pending Truck Approvals"
                >
                  <div className="stat-icon" style={{ background: 'rgba(255, 170, 0, 0.1)', color: '#ffa31a' }}>
                    <FaTruck size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Awaiting approvals</span>
                    <div className="stat-value">{summary.pendingTrucks}</div>
                  </div>
                </div>

                <div 
                  className="stat-card"
                  style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onClick={() => navigate('/admin/fleet')}
                  title="View Verified Active Fleet"
                >
                  <div className="stat-icon" style={{ background: 'rgba(0, 230, 100, 0.1)', color: '#00e664' }}>
                    <FaTruck size={20} />
                  </div>
                  <div>
                    <span className="stat-label">Active Haulers</span>
                    <div className="stat-value">{summary.activeTrucks}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PROFILE OVERVIEW */}
          {activeTab === 'profile' && (
            <div style={{ marginTop: '-2rem' }}>
              <Profile />
            </div>
          )}

          {/* TAB 2: USERS MANAGER */}
          {activeTab === 'users' && (
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                  <FaSearch size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-select"
                  style={{ maxWidth: '200px' }}
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                >
                  <option value="">All Roles</option>
                  <option value="ROLE_CUSTOMER">Customer</option>
                  <option value="ROLE_DRIVER">Driver</option>
                  <option value="ROLE_PICKUP">Pickup Partner</option>
                  <option value="ROLE_ADMIN">Admin</option>
                </select>
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Account Name</th>
                      <th>Email ID</th>
                      <th>Phone</th>
                      <th>Access Level</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u.id}>
                        <td style={{ fontWeight: 600 }}>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone}</td>
                        <td>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            background: u.role === 'ROLE_ADMIN' ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.05)',
                            color: u.role === 'ROLE_ADMIN' ? 'var(--color-primary)' : 'var(--text-primary)'
                          }}>
                            {u.role.replace('ROLE_', '')}
                          </span>
                        </td>
                        <td>
                          {u.active ? (
                            <span className="badge badge-delivered">Active</span>
                          ) : (
                            <span className="badge badge-cancelled">Suspended</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {/* Admin cannot suspend themselves */}
                          {u.email !== user.email ? (
                            u.active ? (
                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => setOpenSuspendModal({ userObj: u, suspend: true })}
                              >
                                <FaBan size={12} /> Suspend
                              </button>
                            ) : (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => setOpenSuspendModal({ userObj: u, suspend: false })}
                              >
                                <FaUnlock size={12} /> Reinstate
                              </button>
                            )
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Self (Active)</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: DOCUMENT APPROVALS */}
          {activeTab === 'trucks' && (
            <div className="glass-card">
              <h3 className="form-section-title">
                <FaTruck size={20} />
                <span>Pending Vehicle Approvals</span>
              </h3>

              {pendingTrucks.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '240px' }}>
                  <FaCheck size={40} style={{ color: '#00e664', marginBottom: '0.5rem' }} />
                  <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Approvals clean!</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No transporter vehicles are currently awaiting document review.</p>
                </div>
              ) : (
                <div className="grid-2" style={{ gap: '1.5rem' }}>
                  {pendingTrucks.map(truck => (
                    <div key={truck.id} className="glass-card" style={{ background: 'rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Transporter ID: {truck.id.substring(0, 8)}...</span>
                          <h4 style={{ fontSize: '1.25rem', color: 'var(--color-secondary)' }}>{truck.registrationNumber}</h4>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Type: {truck.truckType} | Load: {truck.capacityTons} Tons</span>
                        </div>
                      </div>

                      <div style={{
                        background: 'rgba(255,255,255,0.02)',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        marginBottom: '1.25rem',
                        border: '1px solid rgba(255,255,255,0.04)'
                      }}>
                        <div><strong>Owner:</strong> {truck.ownerName} ({truck.ownerPhone})</div>
                        <div><strong>Operating Area:</strong> {truck.currentRouteArea || 'Not specified'}</div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <a href={truck.rcDocumentUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                          <FaEye size={12} /> View RC
                        </a>
                        <a href={truck.licenseUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                          <FaEye size={12} /> View License
                        </a>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => setOpenVerifyModal({ id: truck.id, approve: false })}
                        >
                          <FaTimes size={12} /> Reject
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => setOpenVerifyModal({ id: truck.id, approve: true })}
                        >
                          <FaCheck size={12} /> Approve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CONSOLIDATION & PAIRING BOARD */}
          {activeTab === 'pairings' && (
            <div className="grid-2">
              {/* Unassigned Shipments List */}
              <div className="glass-card">
                <h3 className="form-section-title">
                  <FaBox size={20} />
                  <span>Unassigned Bookings ({pendingShipments.length})</span>
                </h3>

                {pendingShipments.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
                    <FaCheck size={40} style={{ color: '#00e664', marginBottom: '0.5rem' }} />
                    <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>All Cargo Assigned</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Every booked shipment has been successfully mapped to a transporter.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '550px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                    {pendingShipments.map(ship => (
                      <div 
                        key={ship.id} 
                        className={`glass-card`} 
                        style={{
                          padding: '1rem',
                          background: selectedShipment?.id === ship.id ? 'var(--color-primary-glow)' : 'rgba(0,0,0,0.15)',
                          borderColor: selectedShipment?.id === ship.id ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                          cursor: 'pointer'
                        }}
                        onClick={() => handleSelectPairing(ship)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span style={{ fontFamily: 'monospace' }}>ID: {ship.trackingNumber || ship.id.substring(0,8)}...</span>
                          <span style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>₹{ship.estimatedCost}</span>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.35rem 0', fontWeight: 600 }}>
                          <span>{ship.pickupCity}</span>
                          <FaArrowRight size={12} />
                          <span>{ship.dropCity}</span>
                        </div>
                        
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Weight: {ship.totalWeightKg} kg</span>
                          <span>Items: {ship.items?.length || 0}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Assignment & Consolidation Configuration Pane */}
              <div className="glass-card">
                <h3 className="form-section-title">
                  <FaCodeBranch size={20} />
                  <span>Consolidation & Truck Pairing</span>
                </h3>

                {!selectedShipment ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', textAlign: 'center' }}>
                    <FaQuestionCircle size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                    <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Select a Booking</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.25rem' }}>Select a shipment booking from the left to search for matching consolidation runs and assign vehicles.</p>
                  </div>
                ) : (
                  <div>
                    <div style={{ marginBottom: '1.5rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>SELECTED BASE BOOKING</span>
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                        <span>{selectedShipment.pickupCity}</span>
                        <FaArrowRight size={14} />
                        <span>{selectedShipment.dropCity}</span>
                      </h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                          Total cargo weight: <strong>{selectedShipment.totalWeightKg} kg</strong> | Fare: ₹{selectedShipment.estimatedCost}
                        </p>
                        <div style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          <span style={{ display: 'block', fontWeight: 600, color: 'var(--text-primary)' }}>Customer Details</span>
                          <span>{selectedShipment.customerName}</span> <br/>
                          <span style={{ fontFamily: 'monospace' }}>{selectedShipment.customerPhone}</span>
                        </div>
                      </div>
                    </div>

                    {/* Consolidation Candidates */}
                    <div style={{ marginBottom: '1.5rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', fontWeight: 600, marginBottom: '0.5rem' }}>
                        Consolidation candidates (Same route & cities)
                      </span>
                      {loadingConsolidation ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '1rem' }}>
                          <FaSpinner size={16} className="pulse-icon" style={{ animation: 'spin 1s linear infinite' }} />
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Scanning logs...</span>
                        </div>
                      ) : consolidationCandidates.length === 0 ? (
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.01)', padding: '0.75rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.02)' }}>
                          No other pending bookings match this specific route for consolidation.
                        </p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
                          {consolidationCandidates.map(cand => (
                            <label 
                              key={cand.id} 
                              className="glass-card" 
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.6rem 0.8rem',
                                background: selectedConsolidationIds.includes(cand.id) ? 'rgba(0, 230, 180, 0.08)' : 'rgba(0,0,0,0.1)',
                                borderColor: selectedConsolidationIds.includes(cand.id) ? 'var(--color-secondary)' : 'var(--border-light)',
                                cursor: 'pointer'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={selectedConsolidationIds.includes(cand.id)}
                                onChange={() => toggleConsolidationSelection(cand.id)}
                              />
                              <div style={{ flex: 1, fontSize: '0.82rem' }}>
                                <div><strong>ID:</strong> {cand.trackingNumber || cand.id.substring(0,8)}... | Cargo: {cand.totalWeightKg} kg</div>
                                <div style={{ color: 'var(--text-secondary)' }}>Val: ₹{cand.estimatedCost} | {cand.pickupAddress}</div>
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Truck selection */}
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                      <label className="form-label">Search Route / Location</label>
                      <div style={{ position: 'relative', marginBottom: '1rem' }}>
                        <FaSearch style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                          type="text"
                          className="form-input"
                          style={{ paddingLeft: '2.5rem' }}
                          placeholder="Search by city or area..."
                          value={routeSearch}
                          onChange={(e) => setRouteSearch(e.target.value)}
                        />
                      </div>

                      <label className="form-label">Assign Approved Carrier</label>
                      <select
                        className="form-select"
                        value={selectedTruckId}
                        onChange={(e) => setSelectedTruckId(e.target.value)}
                      >
                        <option value="">Select available verified truck ({availableTrucks.length} available)...</option>
                        {availableTrucks
                          .filter(tr => {
                            if (!routeSearch || !routeSearch.trim()) return true;
                            const searchStr = routeSearch.toLowerCase().trim();
                            const routeArea = (tr.currentRouteArea || '').toLowerCase();
                            if (!routeArea) return true; // Show truck if no restriction
                            
                            if (routeArea.includes(searchStr) || searchStr.includes(routeArea)) return true;
                            
                            // Check word-by-word (e.g. "Hyderabad", "Telangana")
                            const searchWords = searchStr.split(/[\s,.-]+/).filter(w => w.length >= 3);
                            const routeWords = routeArea.split(/[\s,.-]+/).filter(w => w.length >= 3);
                            
                            if (searchWords.length === 0) return true;
                            
                            return searchWords.some(sw => 
                              routeWords.some(rw => rw.includes(sw) || sw.includes(rw))
                            );
                          })
                          .map(tr => {
                          const capacityKg = tr.capacityTons * 1000;
                          return (
                            <option key={tr.id} value={tr.id}>
                              {tr.registrationNumber} ({tr.ownerName}) - Route: {tr.currentRouteArea || 'N/A'} (Max: {tr.capacityTons}T)
                            </option>
                          );
                        })}
                      </select>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                        *Only approved, verified carriers matching the location are shown.
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedShipment(null)}>
                        Cancel
                      </button>
                      <button 
                        className="btn btn-primary" 
                        style={{ flex: 2 }}
                        onClick={handleAssignPairing}
                        disabled={actionLoading || !selectedTruckId}
                      >
                        {actionLoading ? (
                          <>
                            <FaSpinner size={16} className="pulse-icon" style={{ marginRight: 6, animation: 'spin 1s linear infinite' }} />
                            <span>Pairing Carrier...</span>
                          </>
                        ) : (
                          <span>
                            {selectedConsolidationIds.length > 0 ? `Assign Consolidated Batch (${selectedConsolidationIds.length + 1})` : 'Assign Carrier'}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: FLEET REGISTRY */}
          {activeTab === 'fleet' && (
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                  <FaSearch size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="Search by registration or owner..."
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                    value={fleetSearch}
                    onChange={(e) => setFleetSearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-select"
                  style={{ maxWidth: '200px' }}
                  value={fleetTypeFilter}
                  onChange={(e) => setFleetTypeFilter(e.target.value)}
                >
                  <option value="">All Vehicle Types</option>
                  <option value="MINI">Mini Truck</option>
                  <option value="MEDIUM">Medium Cargo</option>
                  <option value="LARGE">Large Lorry</option>
                  <option value="HEAVY">Heavy Multi-Axle</option>
                </select>
                <select
                  className="form-select"
                  style={{ maxWidth: '200px' }}
                  value={fleetVerifiedFilter}
                  onChange={(e) => setFleetVerifiedFilter(e.target.value)}
                >
                  <option value="">All Verification States</option>
                  <option value="verified">Verified Only</option>
                  <option value="unverified">Pending Approvals</option>
                </select>
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Reg Number</th>
                      <th>Owner Name</th>
                      <th>Type & Capacity</th>
                      <th>Operating Area</th>
                      <th>Duty Status</th>
                      <th>Verification</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFleet.map(truck => (
                      <tr key={truck.id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>{truck.registrationNumber}</td>
                        <td>{truck.ownerName}</td>
                        <td>{truck.truckType} ({truck.capacityTons} Tons)</td>
                        <td>{truck.currentRouteArea || 'All Routes'}</td>
                        <td>
                          {(truck.available ?? truck.isAvailable) ? (
                            <span className="badge badge-delivered">Online</span>
                          ) : (
                            <span className="badge">Offline</span>
                          )}
                        </td>
                        <td>
                          {(truck.verified ?? truck.isVerified) ? (
                            <span className="badge badge-delivered">Approved</span>
                          ) : (
                            <span className="badge badge-pending">Pending</span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                            <a href={truck.rcDocumentUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ padding: '0.2rem 0.5rem' }}>
                              <FaEye size={12} /> RC
                            </a>
                            {!(truck.verified ?? truck.isVerified) && (
                              <>
                                <button
                                  className="btn btn-danger btn-sm"
                                  style={{ padding: '0.2rem 0.5rem' }}
                                  onClick={() => setOpenVerifyModal({ id: truck.id, approve: false })}
                                >
                                  <FaTimes size={12} />
                                </button>
                                <button
                                  className="btn btn-primary btn-sm"
                                  style={{ padding: '0.2rem 0.5rem' }}
                                  onClick={() => setOpenVerifyModal({ id: truck.id, approve: true })}
                                >
                                  <FaCheck size={12} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: TRACK SHIPMENTS */}
          {activeTab === 'track' && (
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
                  <FaSearch size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    placeholder="Search by ID, route, customer details..."
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                    value={shipmentSearch}
                    onChange={(e) => setShipmentSearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-select"
                  style={{ maxWidth: '200px' }}
                  value={shipmentStatusFilter}
                  onChange={(e) => setShipmentStatusFilter(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending Assignment</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="PICKED">Picked Up / Loaded</option>
                  <option value="IN_TRANSIT">In Transit</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Shipment ID</th>
                      <th>Customer Details</th>
                      <th>Route</th>
                      <th>Cargo Weight</th>
                      <th>Cost</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredShipments.map(ship => (
                      <tr key={ship.id}>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{ship.trackingNumber || ship.id.substring(0, 8)}...</td>
                        <td>
                          <div>{ship.customerName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ship.customerPhone}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                            <span>{ship.pickupCity}</span>
                            <FaArrowRight size={12} />
                            <span>{ship.dropCity}</span>
                          </div>
                        </td>
                        <td>{ship.totalWeightKg} kg</td>
                        <td style={{ fontWeight: 600 }}>₹{ship.estimatedCost}</td>
                        <td>
                          <span className={`badge ${
                            ship.status === 'DELIVERED' ? 'badge-delivered' :
                            ship.status === 'CANCELLED' ? 'badge-cancelled' :
                            ship.status === 'PENDING' ? 'badge-pending' :
                            ship.status === 'ASSIGNED' ? 'badge-assigned' :
                            ship.status === 'PICKED' ? 'badge-picked' : 'badge-transit'
                          }`}>
                            {ship.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setSelectedDetailedShipment(ship);
                              setStatusOverrideTarget(ship.status);
                              setCancellationReasonText('');
                            }}
                          >
                            <FaInfoCircle size={12} /> Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: AUDIT LOGS */}
          {activeTab === 'logs' && (
            <div className="glass-card">
              <h3 className="form-section-title">
                <FaShieldAlt size={20} />
                <span>Platform Audit Log Viewer</span>
              </h3>

              <div className="table-wrapper" style={{ maxHeight: '550px', overflowY: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Admin Name</th>
                      <th>Operation Logged</th>
                      <th>Object Type</th>
                      <th>Ref ID</th>
                      <th>Context Details</th>
                      <th>Host IP</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map(log => (
                      <tr key={log.id}>
                        <td style={{ fontWeight: 600 }}>{log.userEmail}</td>
                        <td>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            background: log.action.includes('REJECT') || log.action.includes('SUSPEND') ? 'rgba(255, 50, 50, 0.1)' : 'rgba(0, 230, 100, 0.1)',
                            color: log.action.includes('REJECT') || log.action.includes('SUSPEND') ? '#ff4d4d' : '#00cc55'
                          }}>
                            {log.action}
                          </span>
                        </td>
                        <td>{log.entityType}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{log.entityId ? log.entityId.substring(0, 8) + '...' : 'N/A'}</td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{log.notes}</td>
                        <td style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{log.ipAddress}</td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(log.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: SUPPORT TICKETS */}
          {activeTab === 'support' && (
            <div className="glass-card">
              <h3 className="form-section-title">
                <FaHeadset size={20} />
                <span>Support Tickets ({supportTickets.length} total &middot; {supportTickets.filter(t => t.status === 'OPEN').length} open)</span>
              </h3>

              {supportTickets.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <FaHeadset size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                  <p>No support tickets yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {supportTickets.map(ticket => {
                    const statusColor = {
                      OPEN: '#3b82f6',
                      IN_PROGRESS: '#f59e0b',
                      RESOLVED: '#10b981',
                      CLOSED: '#6b7280',
                    }[ticket.status] || '#6b7280';
                    const roleColor = {
                      ROLE_DRIVER: '#6366f1',
                      ROLE_CUSTOMER: '#10b981',
                      ROLE_PICKUP: '#f59e0b',
                      ROLE_ADMIN: '#ef4444',
                    }[ticket.raisedByRole] || '#6b7280';
                    const replyText = ticketReplyMap[ticket.id] ?? ticket.adminReply ?? '';
                    const replyStatus = ticketStatusMap[ticket.id] ?? ticket.status;
                    return (
                      <div
                        key={ticket.id}
                        style={{
                          border: '1px solid var(--border-light)',
                          borderLeft: `4px solid ${statusColor}`,
                          borderRadius: 'var(--radius-md)',
                          padding: '1.25rem',
                          background: 'rgba(0,0,0,0.08)',
                        }}
                      >
                        {/* Header row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <div>
                            <span style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>
                              #{ticket.id?.substring(0, 8)} &middot; {ticket.category} &middot; {new Date(ticket.createdAt).toLocaleString('en-IN')}
                            </span>
                            <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{ticket.subject}</strong>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '0.73rem', fontWeight: 700, color: roleColor, background: `${roleColor}18`, padding: '0.2rem 0.6rem', borderRadius: 50 }}>
                              {ticket.raisedByRole?.replace('ROLE_', '')}
                            </span>
                            <span style={{ fontSize: '0.73rem', fontWeight: 700, color: statusColor, background: `${statusColor}18`, padding: '0.2rem 0.6rem', borderRadius: 50 }}>
                              {ticket.status}
                            </span>
                          </div>
                        </div>

                        {/* User info */}
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>{ticket.raisedByName}</strong> &middot; {ticket.raisedByEmail}
                        </div>

                        {/* Description */}
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 1rem 0', padding: '0.75rem', background: 'rgba(0,0,0,0.06)', borderRadius: 'var(--radius-sm)' }}>
                          {ticket.description}
                        </p>

                        {/* Reply section */}
                        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                          <label className="form-label" style={{ fontSize: '0.82rem', marginBottom: '0.4rem', display: 'block' }}>
                            <FaReply size={12} style={{ marginRight: 4, color: '#6366f1' }} />
                            Admin Reply
                          </label>
                          <textarea
                            className="form-input"
                            rows={3}
                            style={{ resize: 'vertical', fontSize: '0.88rem', lineHeight: 1.6 }}
                            placeholder="Type your reply to this ticket..."
                            value={replyText}
                            onChange={(e) => setTicketReplyMap(prev => ({ ...prev, [ticket.id]: e.target.value }))}
                          />
                          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                            <select
                              className="form-select"
                              style={{ flex: 1, minWidth: 150 }}
                              value={replyStatus}
                              onChange={(e) => setTicketStatusMap(prev => ({ ...prev, [ticket.id]: e.target.value }))}
                            >
                              <option value="OPEN">🟦 Open</option>
                              <option value="IN_PROGRESS">🟡 In Progress</option>
                              <option value="RESOLVED">✅ Resolved</option>
                              <option value="CLOSED">⬛ Closed</option>
                            </select>
                            <button
                              className="btn btn-primary btn-sm"
                              style={{ whiteSpace: 'nowrap' }}
                              disabled={ticketReplyLoading[ticket.id]}
                              onClick={async () => {
                                setTicketReplyLoading(prev => ({ ...prev, [ticket.id]: true }));
                                try {
                                  const res = await api.put(`/tickets/admin/${ticket.id}/reply`, {
                                    adminReply: replyText,
                                    status: replyStatus,
                                  });
                                  // Update in list
                                  setSupportTickets(prev => prev.map(t => t.id === ticket.id ? res.data.data : t));
                                  showToast('success', 'Ticket updated successfully');
                                } catch (err) {
                                  showToast('error', err.message || 'Failed to update ticket');
                                } finally {
                                  setTicketReplyLoading(prev => ({ ...prev, [ticket.id]: false }));
                                }
                              }}
                            >
                              {ticketReplyLoading[ticket.id] ? <FaSpinner size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <><FaReply size={14} style={{ marginRight: 4 }} />Update Ticket</>}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: RATE MANAGEMENT */}
          {activeTab === 'rates' && (
            <div className="glass-card">
              <h3 className="form-section-title">
                <FaDollarSign size={20} />
                <span>Global Rate & Revenue Split Management</span>
              </h3>
              
              <div className="grid-2" style={{ gap: '1.5rem' }}>
                {globalRates.map(rate => (
                  <div key={rate.id} className="glass-card" style={{ background: 'rgba(0,0,0,0.15)' }}>
                    <h4 style={{ color: 'var(--color-primary)', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                      {rate.name} ({rate.targetRole})
                    </h4>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Base Fare (₹)</label>
                        <input type="number" className="form-input" 
                          value={rate.baseFare || 0} 
                          onChange={(e) => {
                            const newRates = [...globalRates];
                            const idx = newRates.findIndex(r => r.id === rate.id);
                            newRates[idx].baseFare = e.target.value;
                            setGlobalRates(newRates);
                          }} 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label className="form-label">Commission Percentage (%)</label>
                        <input type="number" className="form-input" 
                          value={rate.commissionPercentage || 0} 
                          onChange={(e) => {
                            const newRates = [...globalRates];
                            const idx = newRates.findIndex(r => r.id === rate.id);
                            newRates[idx].commissionPercentage = e.target.value;
                            setGlobalRates(newRates);
                          }} 
                        />
                      </div>
                      
                      <div className="form-group">
                        <label className="form-label">Fixed Fee (₹)</label>
                        <input type="number" className="form-input" 
                          value={rate.fixedFee || 0} 
                          onChange={(e) => {
                            const newRates = [...globalRates];
                            const idx = newRates.findIndex(r => r.id === rate.id);
                            newRates[idx].fixedFee = e.target.value;
                            setGlobalRates(newRates);
                          }} 
                        />
                      </div>
                      
                      <button className="btn btn-primary" disabled={actionLoading} onClick={() => handleUpdateRate(rate.id, rate)}>
                        {actionLoading ? 'Saving...' : 'Update Rate Config'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Verification Dialog Overlay */}
      {openVerifyModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ marginBottom: '1.25rem' }}>
              {openVerifyModal.approve ? 'Approve Transporter Documentation' : 'Reject Transporter Documentation'}
            </h3>
            <div className="form-group">
              <label className="form-label">Review Notes / Reasons</label>
              <textarea
                rows="3"
                className="form-textarea"
                placeholder={openVerifyModal.approve ? 'Documents validated, carrier active...' : 'RC document resolution is poor, insurance page missing...'}
                value={verifyNotes}
                onChange={(e) => setVerifyNotes(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={() => { setOpenVerifyModal(null); setVerifyNotes(''); }} disabled={actionLoading}>
                Cancel
              </button>
              <button 
                className={openVerifyModal.approve ? 'btn btn-primary' : 'btn-danger'} 
                onClick={() => handleVerifyTruck(openVerifyModal.approve)}
                disabled={actionLoading}
              >
                Confirm Decision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: VERSION CONTROL */}
      {activeTab === 'versions' && (
        <div className="glass-card">
          <div className="grid-2">
            <div>
              <h3 className="form-section-title">
                <FaCodeBranch size={20} />
                <span>App & Client Release Manager</span>
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                Control which client versions (Web, Android, iOS) can access the platform and mandate upgrades for outdated apps.
              </p>
              
              <div style={{ 
                background: 'rgba(234, 179, 8, 0.08)', 
                padding: '1rem', 
                borderRadius: 'var(--radius-md)', 
                marginBottom: '1.5rem', 
                border: '1px solid rgba(234, 179, 8, 0.25)' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '1rem' }}>💡</span>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '0.88rem' }}>How does Version Control work?</strong>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', lineHeight: '1.5', margin: 0 }}>
                  Mobile apps installed on customer and driver phones cannot update immediately. When you release critical fixes, use 
                  <strong> "Force Upgrade"</strong> to mandate that users update their app from the App Store or Play Store before continuing.
                </p>
              </div>
              
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Platform</th>
                      <th>App Version</th>
                      <th>Upgrade Policy</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appVersions.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
                          No version records registered yet. Fill out the form on the right to register your first release!
                        </td>
                      </tr>
                    ) : (
                      appVersions.map(v => (
                        <tr key={v.id}>
                          <td><strong>{v.platform}</strong></td>
                          <td><code>{v.versionNumber}</code></td>
                          <td>
                            <span style={{ 
                              fontSize: '0.78rem', 
                              padding: '0.2rem 0.5rem', 
                              borderRadius: '4px',
                              background: v.isMandatoryUpdate ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                              color: v.isMandatoryUpdate ? '#ef4444' : '#3b82f6',
                              fontWeight: 600
                            }}>
                              {v.isMandatoryUpdate ? '⚠️ Force Upgrade' : '✓ Optional'}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${v.status === 'ACTIVE' ? 'badge-delivered' : 'badge-cancelled'}`}>
                              {v.status}
                            </span>
                          </td>
                          <td>
                            {v.status === 'ACTIVE' ? (
                              <button className="btn btn-danger btn-sm" onClick={() => handleUpdateVersionStatus(v.id, 'DEPRECATED')} title="Retire this version">
                                Deprecate
                              </button>
                            ) : (
                              <button className="btn btn-secondary btn-sm" onClick={() => handleUpdateVersionStatus(v.id, 'ACTIVE')} title="Re-enable this version">
                                Reactivate
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.02)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <h3 className="form-section-title" style={{ marginTop: 0 }}>
                <span>Register New App Release</span>
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '-0.3rem', marginBottom: '1.2rem' }}>
                Announce or enforce a new version of the Web, Android, or iOS client.
              </p>

              <form onSubmit={handleCreateVersion}>
                <div className="form-group">
                  <label className="form-label">
                    Client Platform
                    <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>
                      Which application are you releasing?
                    </span>
                  </label>
                  <select 
                    className="form-select"
                    value={newVersionForm.platform}
                    onChange={(e) => setNewVersionForm({...newVersionForm, platform: e.target.value})}
                    required
                  >
                    <option value="WEB">🌐 WEB (Browser Dashboard)</option>
                    <option value="ANDROID">📱 ANDROID (Driver / Customer App)</option>
                    <option value="IOS">🍎 IOS (Apple App Store)</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label">
                    Release Version Number
                    <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>
                      Semantic version code published to users
                    </span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={newVersionForm.versionNumber}
                    onChange={(e) => setNewVersionForm({...newVersionForm, versionNumber: e.target.value})}
                    placeholder="e.g. v2.1.0 or v1.0.4"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Upgrade Policy
                    <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>
                      Force users to install?
                    </span>
                  </label>
                  <label style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem', 
                    cursor: 'pointer', 
                    padding: '0.65rem 0.85rem', 
                    background: newVersionForm.isMandatoryUpdate ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg-light, rgba(0,0,0,0.03))',
                    borderRadius: 'var(--radius-sm)',
                    border: newVersionForm.isMandatoryUpdate ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--border-light)'
                  }}>
                    <input 
                      type="checkbox"
                      checked={newVersionForm.isMandatoryUpdate}
                      onChange={(e) => setNewVersionForm({...newVersionForm, isMandatoryUpdate: e.target.checked})}
                    />
                    <span style={{ fontSize: '0.85rem', fontWeight: newVersionForm.isMandatoryUpdate ? 600 : 'normal' }}>
                      {newVersionForm.isMandatoryUpdate ? '⚠️ Force Upgrade (Lock App until updated)' : 'Optional Update (User can update later)'}
                    </span>
                  </label>
                </div>

                <div style={{ 
                  marginTop: '0.8rem', 
                  padding: '0.65rem 0.85rem', 
                  borderRadius: 'var(--radius-sm)', 
                  background: 'rgba(59, 130, 246, 0.06)', 
                  border: '1px solid rgba(59, 130, 246, 0.15)',
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)'
                }}>
                  {newVersionForm.isMandatoryUpdate ? (
                    <span>🚨 <strong>Strict Mode:</strong> Users on older versions will be blocked until they update.</span>
                  ) : (
                    <span>ℹ️ <strong>Flexible Mode:</strong> Users can continue using older versions or choose to update later.</span>
                  )}
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.2rem' }} disabled={actionLoading}>
                  {actionLoading ? 'Registering...' : 'Publish Version Policy'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB: NOTIFICATION SETTINGS */}
      {activeTab === 'notifications' && (
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <FaEnvelope size={24} style={{ color: 'var(--color-primary)' }} />
            <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text-primary)' }}>Notification Command Center</h2>
          </div>
          
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Control global communication settings across the platform. These switches act as master overrides for the Notification Microservice.
          </p>

          {!notificationConfig ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <FaSpinner size={24} className="pulse-icon" style={{ animation: 'spin 1s linear infinite' }} />
              <p style={{ marginTop: '1rem' }}>Connecting to Notification Service...</p>
            </div>
          ) : (
            <div className="grid-2" style={{ gap: '2rem' }}>
              
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-secondary)' }}>Master Kill Switches</h3>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Email Notifications</strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Send booking confirmations and alerts via Email</span>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={notificationConfig.emailEnabled} 
                      onChange={async (e) => {
                        const newVal = e.target.checked;
                        setNotificationConfig({...notificationConfig, emailEnabled: newVal});
                        try {
                          await api.put('/notifications/config', { emailEnabled: newVal });
                          showToast('success', 'Email notifications ' + (newVal ? 'enabled' : 'disabled'));
                        } catch (err) {
                          showToast('error', 'Failed to save setting');
                          setNotificationConfig({...notificationConfig, emailEnabled: !newVal});
                        }
                      }}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-primary)' }}>WhatsApp Alerts</strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Send real-time OTPs and driver updates via WhatsApp</span>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={notificationConfig.whatsappEnabled} 
                      onChange={async (e) => {
                        const newVal = e.target.checked;
                        setNotificationConfig({...notificationConfig, whatsappEnabled: newVal});
                        try {
                          await api.put('/notifications/config', { whatsappEnabled: newVal });
                          showToast('success', 'WhatsApp notifications ' + (newVal ? 'enabled' : 'disabled'));
                        } catch (err) {
                          showToast('error', 'Failed to save setting');
                          setNotificationConfig({...notificationConfig, whatsappEnabled: !newVal});
                        }
                      }}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-secondary)' }}>Batching & Frequency</h3>
                
                <div className="form-group">
                  <label className="form-label">Alert Frequency</label>
                  <select 
                    className="form-select"
                    value={notificationConfig.frequency}
                    onChange={async (e) => {
                      const newVal = e.target.value;
                      setNotificationConfig({...notificationConfig, frequency: newVal});
                      try {
                        await api.put('/notifications/config', { frequency: newVal });
                        showToast('success', 'Notification frequency updated to ' + newVal);
                      } catch (err) {
                        showToast('error', 'Failed to save frequency');
                      }
                    }}
                  >
                    <option value="REALTIME">Real-time (Immediate)</option>
                    <option value="HOURLY">Hourly Batch (Consolidated)</option>
                    <option value="DAILY">Daily Digest (End of Day)</option>
                  </select>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Critical alerts (like OTPs) will always be real-time, regardless of this setting.
                  </p>
                </div>

                <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(0,255,100,0.05)', border: '1px solid rgba(0,255,100,0.2)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#00e664', fontWeight: 600 }}>
                    <FaCheckCircle /> Service Status: {notificationConfig.status}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem', margin: 0 }}>
                    Successfully connected to internal message broker (RabbitMQ).
                  </p>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

      {/* Suspension Dialog Overlay */}
      {openSuspendModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ marginBottom: '1.25rem', color: openSuspendModal.suspend ? '#ff4d4d' : 'var(--color-secondary)' }}>
              {openSuspendModal.suspend ? 'Suspend Platform Account' : 'Reactivate Platform Account'}
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              You are updating access status for <strong>{openSuspendModal.userObj.name}</strong> ({openSuspendModal.userObj.email}).
            </p>
            {openSuspendModal.suspend && (
              <div className="form-group">
                <label className="form-label">Reason for Suspension</label>
                <textarea
                  rows="3"
                  className="form-textarea"
                  placeholder="e.g. Failure to comply with carrier rate agreements..."
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                />
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={() => { setOpenSuspendModal(null); setSuspendReason(''); }} disabled={actionLoading}>
                Cancel
              </button>
              <button 
                className={openSuspendModal.suspend ? 'btn btn-danger' : 'btn-primary'} 
                onClick={handleSuspendUser}
                disabled={actionLoading}
              >
                Confirm Decision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipment Details Dialog Overlay */}
      {selectedDetailedShipment && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0 }}>Shipment #{selectedDetailedShipment.trackingNumber || selectedDetailedShipment.id.substring(0, 8)} Details</h3>
              <button 
                className="btn btn-secondary btn-sm" 
                style={{ minWidth: 'auto', padding: '0.25rem 0.5rem' }} 
                onClick={() => setSelectedDetailedShipment(null)}
              >
                <FaTimes size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }} className="grid-2">
              {/* Left Column - Route & Customer */}
              <div>
                <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Route & Address</h4>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div>
                    <strong>Pickup:</strong>
                    <div style={{ marginLeft: '0.5rem' }}>{selectedDetailedShipment.pickupAddress}, {selectedDetailedShipment.pickupCity}</div>
                  </div>
                  <div>
                    <strong>Dropoff:</strong>
                    <div style={{ marginLeft: '0.5rem' }}>{selectedDetailedShipment.dropAddress}, {selectedDetailedShipment.dropCity}</div>
                  </div>
                </div>

                <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Customer Contact</h4>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div>{selectedDetailedShipment.customerName}</div>
                  <div style={{ fontFamily: 'monospace' }}>{selectedDetailedShipment.customerPhone}</div>
                </div>
              </div>

              {/* Right Column - Status & Carrier */}
              <div>
                <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Cargo Information</h4>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div><strong>Total Weight:</strong> {selectedDetailedShipment.totalWeightKg} kg</div>
                  <div><strong>Estimated Cost:</strong> ₹{selectedDetailedShipment.estimatedCost}</div>
                  <div><strong>Status:</strong> <span className={`badge ${
                    selectedDetailedShipment.status === 'DELIVERED' ? 'badge-delivered' :
                    selectedDetailedShipment.status === 'CANCELLED' ? 'badge-cancelled' :
                    selectedDetailedShipment.status === 'PENDING' ? 'badge-pending' :
                    selectedDetailedShipment.status === 'ASSIGNED' ? 'badge-assigned' :
                    selectedDetailedShipment.status === 'PICKED' ? 'badge-picked' : 'badge-transit'
                  }`}>{selectedDetailedShipment.status}</span></div>
                  {selectedDetailedShipment.cancellationReason && (
                    <div style={{ color: 'var(--color-accent)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                      <strong>Cancel Reason:</strong> {selectedDetailedShipment.cancellationReason}
                    </div>
                  )}
                </div>

                <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Assigned Carrier</h4>
                {selectedDetailedShipment.truckId ? (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <div><strong>Truck Reg:</strong> {selectedDetailedShipment.truckRegistrationNumber}</div>
                    <div><strong>Driver Name:</strong> {selectedDetailedShipment.driverName}</div>
                    <div><strong>Driver Phone:</strong> {selectedDetailedShipment.driverPhone}</div>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Unassigned cargo (Awaiting route consolidation or single carrier pair).
                  </div>
                )}
              </div>
            </div>

            {/* Packages Itemization */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Cargo Packages</h4>
              <div className="table-wrapper">
                <table className="data-table" style={{ fontSize: '0.82rem' }}>
                  <thead>
                    <tr>
                      <th>Item Name</th>
                      <th>Qty</th>
                      <th>Weight</th>
                      <th>Fragile</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDetailedShipment.items?.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 600 }}>{item.itemName}</td>
                        <td>{item.quantity}</td>
                        <td>{item.weightKg} kg</td>
                        <td>
                          {item.fragile ? (
                            <span className="badge badge-cancelled" style={{ fontSize: '0.7rem', padding: '0.1rem 0.3rem' }}>fragile</span>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>No</span>
                          )}
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{item.description || 'N/A'}</td>
                      </tr>
                    ))}
                    {!selectedDetailedShipment.items?.length && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No items listed.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Status Override Panel */}
            <div style={{ background: 'rgba(0,0,0,0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
              <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)' }}>
                <FaShieldVirus size={16} style={{ color: 'var(--color-primary)' }} />
                <span>Administrative Override Control</span>
              </h4>
              <div className="grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Override Status To</label>
                  <select 
                    className="form-select"
                    value={statusOverrideTarget}
                    onChange={(e) => setStatusOverrideTarget(e.target.value)}
                    style={{ fontSize: '0.85rem' }}
                  >
                    <option value="">Select Target Status...</option>
                    <option value="PENDING">PENDING</option>
                    <option value="ASSIGNED">ASSIGNED</option>
                    <option value="PICKED">PICKED</option>
                    <option value="IN_TRANSIT">IN_TRANSIT</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>
              {statusOverrideTarget === 'CANCELLED' && (
                <div className="form-group" style={{ marginTop: '0.75rem' }}>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Reason for Cancellation</label>
                  <textarea
                    rows="2"
                    className="form-textarea"
                    placeholder="Enter reason for cancelling this shipment..."
                    value={cancellationReasonText}
                    onChange={(e) => setCancellationReasonText(e.target.value)}
                    style={{ fontSize: '0.85rem' }}
                  />
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleOverrideShipmentStatus(selectedDetailedShipment.id)}
                  disabled={actionLoading || !statusOverrideTarget}
                >
                  {actionLoading ? 'Applying...' : 'Apply Status Override'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Force Notification Modal */}
      {openForceNotifyModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === 'modal-overlay') setOpenForceNotifyModal(false) }}>
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Send Manual Notification</h3>
              <button className="icon-btn" onClick={() => setOpenForceNotifyModal(false)}><FaTimes /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleForceNotify} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Target Audience</label>
                  <select className="form-select" value={forceNotifyTarget} onChange={(e) => setForceNotifyTarget(e.target.value)}>
                    <option value="ALL">All Registered Users</option>
                    <option value="INDIVIDUAL">Specific Individual User</option>
                  </select>
                </div>
                {forceNotifyTarget === 'INDIVIDUAL' && (
                  <div className="form-group">
                    <label className="form-label">Select User</label>
                    <select className="form-select" value={forceNotifyUserId} onChange={(e) => setForceNotifyUserId(e.target.value)} required>
                      <option value="">-- Choose User --</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.email} - {u.role})</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input type="text" className="form-input" required value={forceNotifySubject} onChange={(e) => setForceNotifySubject(e.target.value)} placeholder="Email Subject" />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea rows="4" className="form-textarea" required value={forceNotifyMessage} onChange={(e) => setForceNotifyMessage(e.target.value)} placeholder="Enter the message body here." />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem', gap: '1rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setOpenForceNotifyModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                    {actionLoading ? 'Dispatching...' : 'Dispatch Message'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminDashboard;
