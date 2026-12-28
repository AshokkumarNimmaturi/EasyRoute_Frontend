import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { FaUser, FaUsers, FaEye, FaQuestionCircle, FaClock, FaPhone, FaEdit, FaArrowRight, FaSpinner, FaCalendarAlt, FaLayerGroup, FaChartLine, FaSearch, FaShieldVirus, FaBox, FaCheck, FaInfoCircle, FaExclamationCircle, FaExclamationTriangle, FaTruck, FaTimes, FaShieldAlt, FaCheckCircle, FaEnvelope, FaDollarSign, FaRupeeSign, FaWallet, FaBan, FaUnlock, FaCodeBranch, FaSyncAlt, FaExternalLinkAlt, FaHeadset, FaReply, FaLightbulb, FaCalculator } from 'react-icons/fa';
import Profile from './Profile';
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
  const [shippingRateCards, setShippingRateCards] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [editingShippingCard, setEditingShippingCard] = useState(null);
  const [simForm, setSimForm] = useState({ pickupPincode: '400001', deliveryPincode: '110001', actualWeight: '5', length: '', breadth: '', height: '', paymentMode: 'PREPAID', codAmount: '' });
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [supportTickets, setSupportTickets] = useState([]);

  // Support Ticket reply & detail modal state
  const [ticketReplyMap, setTicketReplyMap] = useState({});
  const [ticketStatusMap, setTicketStatusMap] = useState({});
  const [ticketReplyLoading, setTicketReplyLoading] = useState({});
  const [ticketSearch, setTicketSearch] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loadingTicketDetail, setLoadingTicketDetail] = useState(false);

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
  const [notificationError, setNotificationError] = useState('');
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
    setNotificationError('');
    try {
      const results = await Promise.allSettled([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/trucks/pending'),
        api.get('/admin/trucks/all'),
        api.get('/shipments?status=PENDING'),
        api.get('/admin/audit-logs'),
        api.get('/shipments'),
        api.get('/rates/global'),
        api.get('/rates/shipping-cards'),
        api.get('/rates/couriers'),
        api.get('/tickets/admin/all'),
        api.get('/admin/versions'),
        api.get('/metadata/ui-config/VERSION_CONTROL_INFO'),
        api.get('/notifications/config'),
      ]);

      const [
        summaryResult,
        usersResult,
        pendingTrucksResult,
        trucksResult,
        pendingShipmentsResult,
        logsResult,
        allShipmentsResult,
        globalRatesResult,
        shippingRatesResult,
        couriersResult,
        ticketsResult,
        versionsResult,
        vcInfoResult,
        notifResult,
      ] = results;

      if (summaryResult.status === 'fulfilled') setSummary(summaryResult.value.data?.data || null);
      if (usersResult.status === 'fulfilled') setUsers(usersResult.value.data?.data || []);
      if (pendingTrucksResult.status === 'fulfilled') setPendingTrucks(pendingTrucksResult.value.data?.data || []);
      if (trucksResult.status === 'fulfilled') setTrucks(trucksResult.value.data?.data || []);
      if (pendingShipmentsResult.status === 'fulfilled') setPendingShipments(pendingShipmentsResult.value.data?.data || []);
      if (logsResult.status === 'fulfilled') setAuditLogs(logsResult.value.data?.data || []);
      if (allShipmentsResult.status === 'fulfilled') setAllShipments(allShipmentsResult.value.data?.data || []);
      if (globalRatesResult.status === 'fulfilled') setGlobalRates(globalRatesResult.value.data || []);
      if (shippingRatesResult.status === 'fulfilled') setShippingRateCards(shippingRatesResult.value.data?.data || []);
      if (couriersResult.status === 'fulfilled') setCouriers(couriersResult.value.data?.data || []);
      if (ticketsResult.status === 'fulfilled') setSupportTickets(ticketsResult.value.data?.data || []);
      if (versionsResult.status === 'fulfilled') setAppVersions(versionsResult.value.data || []);

      if (vcInfoResult.status === 'fulfilled') {
        const rawVc = vcInfoResult.value.data;
        setVersionControlInfo(typeof rawVc === 'string' ? JSON.parse(rawVc) : rawVc);
      }

      if (notifResult.status === 'fulfilled') {
        setNotificationConfig(notifResult.value.data);
      } else {
        setNotificationError(notifResult.reason?.message || 'Notification Service is unreachable right now.');
      }

      const criticalFailures = [summaryResult, globalRatesResult, shippingRatesResult].filter(r => r.status === 'rejected');
      if (criticalFailures.length > 0) {
        const err = criticalFailures[0].reason;
        const msg = err?.response?.data?.message || err?.message || 'Some endpoints failed to load';
        showToast('error', `Partial data load warning: ${msg}`);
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
      const res = await api.put(`/rates/${rateId}`, {
        id: rateId,
        targetRole: payload.targetRole,
        name: payload.name,
        baseFare: payload.baseFare === '' ? 0 : Number(payload.baseFare),
        commissionPercentage: payload.commissionPercentage === '' ? 0 : Number(payload.commissionPercentage),
        fixedFee: payload.fixedFee === '' ? 0 : Number(payload.fixedFee),
        active: payload.active ?? true,
      });
      if (res.data) {
        setGlobalRates(prev => prev.map(r => r.id === rateId ? res.data : r));
      }
      showToast('success', 'Role rate card saved to database');
      await fetchDashboardData();
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Failed to update rate card');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveShippingRateCard = async (e) => {
    e.preventDefault();
    if (!editingShippingCard) return;
    setActionLoading(true);
    try {
      const payload = {
        courierId: editingShippingCard.courierId,
        zoneType: editingShippingCard.zoneType,
        weightFrom: Number(editingShippingCard.weightFrom || 0),
        weightTo: Number(editingShippingCard.weightTo || 0),
        basePrice: Number(editingShippingCard.basePrice || 0),
        additionalWeightPrice: Number(editingShippingCard.additionalWeightPrice || 0),
        codFixedFee: Number(editingShippingCard.codFixedFee || 0),
        codPercentage: Number(editingShippingCard.codPercentage || 0),
        fuelPercentage: Number(editingShippingCard.fuelPercentage || 0),
        gstPercentage: Number(editingShippingCard.gstPercentage ?? 18),
        remoteAreaCharge: Number(editingShippingCard.remoteAreaCharge || 0),
        rtoPercentage: Number(editingShippingCard.rtoPercentage || 0),
        active: editingShippingCard.active ?? true,
      };
      if (editingShippingCard.id) {
        await api.put(`/rates/shipping-cards/${editingShippingCard.id}`, payload);
        showToast('success', 'Shipping rate card updated in database');
      } else {
        await api.post('/rates/shipping-cards', payload);
        showToast('success', 'New shipping rate card created in database');
      }
      setEditingShippingCard(null);
      await fetchDashboardData();
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Failed to save shipping rate card');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRunSimulator = async (e) => {
    e.preventDefault();
    setSimLoading(true);
    setSimResult(null);
    try {
      const res = await api.post('/pricing/calculate', {
        pickupPincode: simForm.pickupPincode,
        deliveryPincode: simForm.deliveryPincode,
        actualWeight: Number(simForm.actualWeight || 1),
        length: Number(simForm.length || 0),
        breadth: Number(simForm.breadth || 0),
        height: Number(simForm.height || 0),
        paymentMode: simForm.paymentMode,
        codAmount: simForm.paymentMode === 'COD' ? Number(simForm.codAmount || 0) : 0,
      });
      setSimResult(res.data?.data || null);
    } catch (err) {
      showToast('error', err.response?.data?.message || err.message || 'Simulator calculation failed');
    } finally {
      setSimLoading(false);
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
    const q = userSearch.toLowerCase();
    const matchesSearch = u.name.toLowerCase().includes(q) || 
                          u.email.toLowerCase().includes(q) ||
                          (u.userCode || '').toLowerCase().includes(q);
    const matchesRole = userRoleFilter ? u.role === userRoleFilter : true;
    return matchesSearch && matchesRole;
  });

  const filteredSupportTickets = supportTickets.filter(t => {
    const q = ticketSearch.trim().toLowerCase();
    if (!q) return true;
    return (t.raisedByUserCode || '').toLowerCase().includes(q)
      || (t.raisedByName || '').toLowerCase().includes(q)
      || (t.raisedByEmail || '').toLowerCase().includes(q)
      || (t.subject || '').toLowerCase().includes(q)
      || (t.id || '').toLowerCase().includes(q);
  });

  const handleOpenFullTicket = async (ticket) => {
    setSelectedTicket(ticket);
    setLoadingTicketDetail(true);
    try {
      const res = await api.get(`/tickets/${ticket.id}`);
      if (res.data?.data) {
        setSelectedTicket(res.data.data);
      }
    } catch {
      // Fall back to already loaded ticket data
    } finally {
      setLoadingTicketDetail(false);
    }
  };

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
    const q = shipmentSearch.toLowerCase();
    const matchesSearch = (ship.id || '').toLowerCase().includes(q) || 
                          (ship.trackingNumber || '').toLowerCase().includes(q) ||
                          (ship.pickupCity || '').toLowerCase().includes(q) || 
                          (ship.dropCity || '').toLowerCase().includes(q) || 
                          (ship.customerName && ship.customerName.toLowerCase().includes(q)) ||
                          (ship.customerPhone && ship.customerPhone.toLowerCase().includes(q));
    
    const matchesStatus = shipmentStatusFilter ? ship.status === shipmentStatusFilter : true;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="admin-theme" style={{ display: 'flex', minHeight: 'calc(100vh - 70px)', background: '#fafafa' }}>
      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              {toast.type === 'success' ? <FaCheck size={14} /> : <FaTimes size={14} />}
            </span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="dashboard-main-content">
        {/* Compact Executive Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          paddingBottom: '1.25rem',
          marginBottom: '1.5rem',
          borderBottom: '1px solid #e4e4e7'
        }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#18181b', margin: 0, letterSpacing: '-0.02em' }}>
              Operations Dashboard
            </h1>
            <p style={{ fontSize: '0.84rem', color: '#71717a', margin: '0.2rem 0 0' }}>
              Financial totals, dispatch pipeline, fleet compliance, and active support queue.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={fetchDashboardData}
              disabled={loading}
              style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem', borderRadius: '8px', borderColor: '#d4d4d8' }}
            >
              <FaSyncAlt size={12} className={loading ? 'pulse-icon' : ''} />
              <span>Sync Data</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setOpenForceNotifyModal(true)}
              style={{ padding: '0.5rem 0.95rem', fontSize: '0.82rem', borderRadius: '8px', boxShadow: 'none' }}
            >
              <FaEnvelope size={12} />
              <span>Send Broadcast</span>
            </button>
          </div>
        </div>

      {loading && !summary ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '400px', gap: '1rem' }}>
          <FaSpinner size={36} className="pulse-icon" style={{ color: '#ea580c', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: '#71717a', fontSize: '0.9rem' }}>Loading operations data...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW / DASHBOARD */}
          {activeTab === 'metrics' && summary && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* 1. Primary KPI Strip (Calm 4-Column Financial & Throughput Grid) */}
              <div className="ops-kpi-grid">
                {[
                  {
                    label: 'Gross Revenue (incl. GST)',
                    value: `₹${Number(summary.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    meta: `GST collected: ₹${Number(summary.totalGst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    to: '/admin/track',
                  },
                  {
                    label: 'Partner Payouts',
                    value: `₹${Number(summary.totalPayouts || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    meta: `Driver ₹${Number(summary.driverPayouts || 0).toFixed(0)} · Pickup ₹${Number(summary.pickupPayouts || 0).toFixed(0)}`,
                    to: '/admin/fleet',
                  },
                  {
                    label: 'Net Platform Margin',
                    value: `₹${Number(summary.platformProfit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    meta: 'Excl. GST platform take',
                    to: '/admin/rates',
                  },
                  {
                    label: 'Total Shipments',
                    value: Number(summary.totalShipments || 0).toLocaleString('en-IN'),
                    meta: `${summary.activeShipments || 0} active · ${summary.completedShipments || 0} delivered`,
                    to: '/admin/track',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    onClick={() => navigate(kpi.to)}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e4e4e7',
                      borderRadius: '10px',
                      padding: '1.15rem 1.25rem',
                      cursor: 'pointer',
                      boxShadow: '0 1px 2px rgba(24, 24, 27, 0.03)',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.45rem' }}>
                      {kpi.label}
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: kpi.valueColor || '#18181b', fontVariantNumeric: 'tabular-nums', lineHeight: 1.15 }}>
                      {kpi.value}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#71717a', marginTop: '0.4rem' }}>
                      {kpi.meta}
                    </div>
                  </div>
                ))}
              </div>

              {/* 2. Compact Action Triage Strip */}
              <div className="ops-triage-strip">
                {[
                  { label: 'Pending Fleet KYC', count: summary.pendingTrucks || 0, cta: 'Review', to: '/admin/trucks', alert: (summary.pendingTrucks || 0) > 0 },
                  { label: 'Unassigned Shipments', count: summary.pendingShipments || 0, cta: 'Assign', to: '/admin/pairings', alert: (summary.pendingShipments || 0) > 0 },
                  {
                    label: 'Open Support Tickets',
                    count: supportTickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
                    cta: 'Resolve',
                    to: '/admin/support',
                    alert: supportTickets.some(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS'),
                  },
                  { label: 'Active Rate Slabs', count: shippingRateCards.length, cta: 'Configure', to: '/admin/rates', alert: false },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="ops-triage-cell"
                    onClick={() => navigate(item.to)}
                  >
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#71717a', fontWeight: 500 }}>{item.label}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.2rem' }}>
                        <span style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: item.alert ? '#eab308' : '#d4d4d8',
                        }} />
                        <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#18181b', fontVariantNumeric: 'tabular-nums' }}>
                          {item.count}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#52525b' }}>{item.cta} →</span>
                  </button>
                ))}
              </div>

              {/* 3. Structured Ledger & Fleet/Queue Panels */}
              <div className="ops-split-grid">
                {/* Left: Recent Shipments Table */}
                <div style={{ background: '#ffffff', border: '1px solid #e4e4e7', borderRadius: '10px', overflow: 'hidden' }}>
                  <div style={{
                    padding: '0.95rem 1.25rem',
                    borderBottom: '1px solid #e4e4e7',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 700, color: '#18181b' }}>Recent Shipments</h3>
                      <div style={{ fontSize: '0.75rem', color: '#71717a' }}>Latest bookings across all corridors</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/admin/track')}
                      style={{ background: 'none', border: 'none', color: '#ca8a04', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                    >
                      View all →
                    </button>
                  </div>

                  {allShipments.length === 0 ? (
                    <div style={{ padding: '2.5rem 1.25rem', textAlign: 'center', color: '#71717a', fontSize: '0.85rem' }}>
                      No shipment bookings recorded yet.
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
                        <thead>
                          <tr style={{ background: '#fafafa', borderBottom: '1px solid #e4e4e7', textAlign: 'left' }}>
                            <th style={{ padding: '0.65rem 1.25rem', fontSize: '0.7rem', fontWeight: 600, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Corridor</th>
                            <th style={{ padding: '0.65rem 0.75rem', fontSize: '0.7rem', fontWeight: 600, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Customer</th>
                            <th style={{ padding: '0.65rem 0.75rem', fontSize: '0.7rem', fontWeight: 600, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Billed</th>
                            <th style={{ padding: '0.65rem 1.25rem', fontSize: '0.7rem', fontWeight: 600, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allShipments.slice(0, 6).map((s) => {
                            const isComplete = s.status === 'DELIVERED';
                            const isPending = s.status === 'PENDING' || s.status === 'ASSIGNED';
                            return (
                              <tr
                                key={s.id}
                                onClick={() => navigate('/admin/track')}
                                style={{ borderBottom: '1px solid #f4f4f5', cursor: 'pointer' }}
                              >
                                <td style={{ padding: '0.75rem 1.25rem', fontWeight: 600, color: '#18181b' }}>
                                  {s.pickupCity} → {s.dropCity}
                                </td>
                                <td style={{ padding: '0.75rem 0.75rem', color: '#52525b' }}>
                                  {s.customerName || 'Customer'}
                                </td>
                                <td style={{ padding: '0.75rem 0.75rem', color: '#18181b', fontWeight: 600, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
                                  ₹{Number(s.estimatedCost || 0).toFixed(2)}
                                </td>
                                <td style={{ padding: '0.75rem 1.25rem', textAlign: 'right' }}>
                                  <span style={{
                                    display: 'inline-block',
                                    padding: '0.18rem 0.55rem',
                                    borderRadius: '4px',
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    background: isComplete ? '#ca8a04' : isPending ? '#fef9c3' : '#f4f4f5',
                                    color: isComplete ? '#ffffff' : isPending ? '#854d0e' : '#3f3f46',
                                    border: isComplete ? '1px solid #ca8a04' : isPending ? '1px solid #fde047' : '1px solid #e4e4e7',
                                  }}>
                                    {s.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Right Column: Network Ledger + Support Queue */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {/* Network & Fleet Summary Table */}
                  <div style={{ background: '#ffffff', border: '1px solid #e4e4e7', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{
                      padding: '0.95rem 1.25rem',
                      borderBottom: '1px solid #e4e4e7',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <h3 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 700, color: '#18181b' }}>Accounts &amp; Fleet</h3>
                      <button
                        type="button"
                        onClick={() => navigate('/admin/users')}
                        style={{ background: 'none', border: 'none', color: '#ca8a04', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Directory →
                      </button>
                    </div>
                    <div>
                      {[
                        { label: 'Registered Accounts', val: summary.totalUsers || 0, to: '/admin/users' },
                        { label: 'Transporters & Drivers', val: summary.totalDrivers || 0, to: '/admin/fleet' },
                        { label: 'Verified Active Vehicles', val: summary.activeTrucks || 0, to: '/admin/fleet' },
                        { label: 'Pending KYC Vehicles', val: summary.pendingTrucks || 0, to: '/admin/trucks' },
                        { label: 'Active Transit Orders', val: summary.activeShipments || 0, to: '/admin/track' },
                      ].map((row, idx, arr) => (
                        <div
                          key={row.label}
                          onClick={() => navigate(row.to)}
                          style={{
                            padding: '0.7rem 1.25rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.83rem',
                            borderBottom: idx < arr.length - 1 ? '1px solid #f4f4f5' : 'none',
                            cursor: 'pointer'
                          }}
                        >
                          <span style={{ color: '#52525b' }}>{row.label}</span>
                          <span style={{ fontWeight: 700, color: '#18181b', fontVariantNumeric: 'tabular-nums' }}>{row.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Support Queue */}
                  <div style={{ background: '#ffffff', border: '1px solid #e4e4e7', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{
                      padding: '0.95rem 1.25rem',
                      borderBottom: '1px solid #e4e4e7',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <h3 style={{ margin: 0, fontSize: '0.92rem', fontWeight: 700, color: '#18181b' }}>Support Queue</h3>
                      <button
                        type="button"
                        onClick={() => navigate('/admin/support')}
                        style={{ background: 'none', border: 'none', color: '#ca8a04', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        All tickets →
                      </button>
                    </div>
                    {supportTickets.length === 0 ? (
                      <div style={{ padding: '1.5rem 1.25rem', textAlign: 'center', color: '#71717a', fontSize: '0.83rem' }}>
                        No open support tickets.
                      </div>
                    ) : (
                      <div>
                        {supportTickets.slice(0, 4).map((t, idx, arr) => (
                          <div
                            key={t.id}
                            onClick={() => navigate('/admin/support')}
                            style={{
                              padding: '0.72rem 1.25rem',
                              borderBottom: idx < arr.length - 1 ? '1px solid #f4f4f5' : 'none',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.75rem',
                              cursor: 'pointer'
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.83rem', fontWeight: 600, color: '#18181b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {t.subject}
                              </div>
                              <div style={{ fontSize: '0.73rem', color: '#71717a' }}>
                                {t.raisedByUserCode || t.raisedByName || 'User'} · {t.category}
                              </div>
                            </div>
                            <span style={{
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              padding: '0.16rem 0.5rem',
                              borderRadius: '4px',
                              background: t.status === 'RESOLVED' ? '#ca8a04' : '#fef9c3',
                              color: t.status === 'RESOLVED' ? '#ffffff' : '#854d0e',
                              border: t.status === 'RESOLVED' ? '1px solid #ca8a04' : '1px solid #fde047',
                              whiteSpace: 'nowrap'
                            }}>
                              {t.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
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
                    placeholder="Search by Platform ID, name, or email..."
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
                      <th>Platform ID</th>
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
                        <td style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-primary)' }}>
                          {u.userCode || '—'}
                        </td>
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
                  <option value="TWO_WHEELER">Two Wheeler</option>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <h3 className="form-section-title" style={{ margin: 0, border: 'none', paddingBottom: 0 }}>
                  <FaHeadset size={20} />
                  <span>Support Tickets ({supportTickets.length} total &middot; {supportTickets.filter(t => t.status === 'OPEN').length} open)</span>
                </h3>
                <div style={{ position: 'relative', minWidth: '260px', flex: '0 1 320px' }}>
                  <FaSearch size={15} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '2.3rem' }}
                    placeholder="Filter by User ID (ER-U...), name, email..."
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                  />
                </div>
              </div>

              {filteredSupportTickets.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <FaHeadset size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                  <p>{supportTickets.length === 0 ? 'No support tickets yet.' : 'No support tickets match your search.'}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {filteredSupportTickets.map(ticket => {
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

                        {/* User info — click User ID to view full ticket */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <button
                              type="button"
                              onClick={() => handleOpenFullTicket(ticket)}
                              title="Click to view full support ticket"
                              style={{
                                fontFamily: 'monospace',
                                fontWeight: 800,
                                fontSize: '0.78rem',
                                padding: '0.22rem 0.65rem',
                                borderRadius: '6px',
                                background: 'rgba(99,102,241,0.14)',
                                color: '#4f46e5',
                                border: '1px solid rgba(99,102,241,0.35)',
                                cursor: 'pointer',
                              }}
                            >
                              User ID: {ticket.raisedByUserCode || ticket.raisedById?.substring(0, 8) || 'N/A'}
                            </button>
                            <strong style={{ color: 'var(--text-primary)' }}>{ticket.raisedByName}</strong> &middot; {ticket.raisedByEmail}
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenFullTicket(ticket)}
                          >
                            View Full Ticket
                          </button>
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
                              <option value="OPEN">Open</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="RESOLVED">Resolved</option>
                              <option value="CLOSED">Closed</option>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* 1. Global Role Revenue Splits */}
              <div className="glass-card">
                <h3 className="form-section-title">
                  <FaDollarSign size={20} />
                  <span>Global Role Revenue Split Management (Saved in PostgreSQL)</span>
                </h3>
                
                <div className="grid-2" style={{ gap: '1.5rem' }}>
                  {globalRates.map(rate => (
                    <div key={rate.id} className="glass-card" style={{ background: 'rgba(0,0,0,0.06)' }}>
                      <h4 style={{ color: 'var(--color-primary)', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                        {rate.name} ({rate.targetRole})
                      </h4>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="form-group">
                          <label className="form-label">Base Fare (₹)</label>
                          <input type="number" step="0.01" className="form-input" 
                            value={rate.baseFare ?? 0} 
                            onChange={(e) => {
                              const val = e.target.value;
                              setGlobalRates(prev => prev.map(r => r.id === rate.id ? { ...r, baseFare: val } : r));
                            }} 
                          />
                        </div>
                        
                        <div className="form-group">
                          <label className="form-label">Commission Percentage (%)</label>
                          <input type="number" step="0.01" className="form-input" 
                            value={rate.commissionPercentage ?? 0} 
                            onChange={(e) => {
                              const val = e.target.value;
                              setGlobalRates(prev => prev.map(r => r.id === rate.id ? { ...r, commissionPercentage: val } : r));
                            }} 
                          />
                        </div>
                        
                        <div className="form-group">
                          <label className="form-label">Fixed Fee (₹)</label>
                          <input type="number" step="0.01" className="form-input" 
                            value={rate.fixedFee ?? 0} 
                            onChange={(e) => {
                              const val = e.target.value;
                              setGlobalRates(prev => prev.map(r => r.id === rate.id ? { ...r, fixedFee: val } : r));
                            }} 
                          />
                        </div>
                        
                        <button className="btn btn-primary" disabled={actionLoading} onClick={() => handleUpdateRate(rate.id, rate)}>
                          {actionLoading ? 'Saving...' : 'Save Role Rate to DB'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Courier & Zone Shipping Rate Cards (Ekart / Blue Dart Matrix) */}
              <div className="glass-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                  <h3 className="form-section-title" style={{ margin: 0, border: 'none', paddingBottom: 0 }}>
                    <FaTruck size={20} />
                    <span>Courier &amp; Zone Shipping Rate Cards ({shippingRateCards.length})</span>
                  </h3>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setEditingShippingCard({
                      id: null,
                      courierId: couriers[0]?.id || '',
                      zoneType: 'NATIONAL',
                      weightFrom: 0,
                      weightTo: 500,
                      basePrice: 60,
                      additionalWeightPrice: 30,
                      codFixedFee: 40,
                      codPercentage: 1.5,
                      fuelPercentage: 10,
                      gstPercentage: 18,
                      remoteAreaCharge: 50,
                      rtoPercentage: 0,
                      active: true,
                    })}
                  >
                    + Add Shipping Rate Slab
                  </button>
                </div>

                {editingShippingCard && (
                  <form onSubmit={handleSaveShippingRateCard} style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.25)', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <strong style={{ color: 'var(--color-primary)' }}>
                        {editingShippingCard.id ? 'Edit Shipping Rate Card' : 'Create New Shipping Rate Card'}
                      </strong>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingShippingCard(null)}>Cancel</button>
                    </div>
                    <div className="grid-3" style={{ gap: '0.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">Courier</label>
                        <select className="form-select" required value={editingShippingCard.courierId} onChange={e => setEditingShippingCard(p => ({ ...p, courierId: e.target.value }))}>
                          <option value="">Select Courier</option>
                          {couriers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Zone</label>
                        <select className="form-select" value={editingShippingCard.zoneType} onChange={e => setEditingShippingCard(p => ({ ...p, zoneType: e.target.value }))}>
                          <option value="LOCAL">LOCAL</option>
                          <option value="INTRASTATE">INTRASTATE</option>
                          <option value="NATIONAL">NATIONAL</option>
                          <option value="REMOTE">REMOTE</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Active</label>
                        <select className="form-select" value={editingShippingCard.active ? 'true' : 'false'} onChange={e => setEditingShippingCard(p => ({ ...p, active: e.target.value === 'true' }))}>
                          <option value="true">Active</option>
                          <option value="false">Inactive</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Weight From (kg)</label>
                        <input type="number" step="0.01" required className="form-input" value={editingShippingCard.weightFrom} onChange={e => setEditingShippingCard(p => ({ ...p, weightFrom: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Weight To (kg)</label>
                        <input type="number" step="0.01" required className="form-input" value={editingShippingCard.weightTo} onChange={e => setEditingShippingCard(p => ({ ...p, weightTo: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Base Price (₹)</label>
                        <input type="number" step="0.01" required className="form-input" value={editingShippingCard.basePrice} onChange={e => setEditingShippingCard(p => ({ ...p, basePrice: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">+Extra Kg Price (₹)</label>
                        <input type="number" step="0.01" required className="form-input" value={editingShippingCard.additionalWeightPrice} onChange={e => setEditingShippingCard(p => ({ ...p, additionalWeightPrice: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Fuel Surcharge (%)</label>
                        <input type="number" step="0.01" className="form-input" value={editingShippingCard.fuelPercentage} onChange={e => setEditingShippingCard(p => ({ ...p, fuelPercentage: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">GST (%)</label>
                        <input type="number" step="0.01" className="form-input" value={editingShippingCard.gstPercentage} onChange={e => setEditingShippingCard(p => ({ ...p, gstPercentage: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">COD Fixed (₹)</label>
                        <input type="number" step="0.01" className="form-input" value={editingShippingCard.codFixedFee} onChange={e => setEditingShippingCard(p => ({ ...p, codFixedFee: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">COD (%)</label>
                        <input type="number" step="0.01" className="form-input" value={editingShippingCard.codPercentage} onChange={e => setEditingShippingCard(p => ({ ...p, codPercentage: e.target.value }))} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Remote/ODA (₹)</label>
                        <input type="number" step="0.01" className="form-input" value={editingShippingCard.remoteAreaCharge} onChange={e => setEditingShippingCard(p => ({ ...p, remoteAreaCharge: e.target.value }))} />
                      </div>
                    </div>
                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={actionLoading}>
                        {actionLoading ? 'Saving...' : 'Save Shipping Rate to DB'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Courier</th>
                        <th>Zone</th>
                        <th>Weight Slab</th>
                        <th>Base (₹)</th>
                        <th>+Per Kg (₹)</th>
                        <th>Fuel %</th>
                        <th>COD</th>
                        <th>GST %</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shippingRateCards.map(card => (
                        <tr key={card.id}>
                          <td style={{ fontWeight: 700 }}>{card.courierName}</td>
                          <td><span className="badge badge-assigned">{card.zoneType}</span></td>
                          <td>{card.weightFrom} – {card.weightTo} kg</td>
                          <td style={{ fontWeight: 700 }}>₹{card.basePrice}</td>
                          <td>₹{card.additionalWeightPrice}</td>
                          <td>{card.fuelPercentage ?? 0}%</td>
                          <td>₹{card.codFixedFee ?? 0} / {card.codPercentage ?? 0}%</td>
                          <td>{card.gstPercentage ?? 18}%</td>
                          <td>
                            <span className={card.active ? 'badge badge-delivered' : 'badge badge-cancelled'}>
                              {card.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingShippingCard({ ...card })}>
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                      {shippingRateCards.length === 0 && (
                        <tr><td colSpan={10} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No shipping rate cards configured yet.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. Live Backend Price Simulator */}
              <div className="glass-card">
                <h3 className="form-section-title">
                  <FaCalculator size={18} />
                  <span>Live Backend Rate Simulator (Test Saved Rates)</span>
                </h3>
                <form onSubmit={handleRunSimulator} className="grid-3" style={{ gap: '0.75rem', alignItems: 'end' }}>
                  <div className="form-group">
                    <label className="form-label">Pickup Pincode</label>
                    <input type="text" className="form-input" required value={simForm.pickupPincode} onChange={e => setSimForm(p => ({ ...p, pickupPincode: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Delivery Pincode</label>
                    <input type="text" className="form-input" required value={simForm.deliveryPincode} onChange={e => setSimForm(p => ({ ...p, deliveryPincode: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Actual Weight (kg)</label>
                    <input type="number" step="0.1" className="form-input" required value={simForm.actualWeight} onChange={e => setSimForm(p => ({ ...p, actualWeight: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Payment Mode</label>
                    <select className="form-select" value={simForm.paymentMode} onChange={e => setSimForm(p => ({ ...p, paymentMode: e.target.value }))}>
                      <option value="PREPAID">PREPAID</option>
                      <option value="COD">COD</option>
                    </select>
                  </div>
                  {simForm.paymentMode === 'COD' && (
                    <div className="form-group">
                      <label className="form-label">COD Amount (₹)</label>
                      <input type="number" className="form-input" value={simForm.codAmount} onChange={e => setSimForm(p => ({ ...p, codAmount: e.target.value }))} />
                    </div>
                  )}
                  <button type="submit" className="btn btn-primary" disabled={simLoading}>
                    {simLoading ? 'Calculating...' : 'Simulate Quote'}
                  </button>
                </form>
                {simResult && (
                  <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Zone: <strong>{simResult.zone}</strong> &middot; Chargeable Wt: <strong>{simResult.chargeableWeight} kg</strong>
                    </div>
                    <div className="grid-2" style={{ gap: '0.75rem' }}>
                      {(simResult.courierOptions || []).map((opt, i) => (
                        <div key={i} style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)', background: 'rgba(0,0,0,0.04)', fontSize: '0.85rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: '0.3rem' }}>
                            <span>{opt.courierName}</span>
                            <span style={{ color: 'var(--color-primary)' }}>₹{opt.total}</span>
                          </div>
                          <div style={{ color: 'var(--text-muted)' }}>
                            Freight ₹{opt.freight} &middot; Fuel ₹{opt.fuelCharge} &middot; COD ₹{opt.codCharge} &middot; GST ₹{opt.gstCharge}
                          </div>
                          <div style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            Driver ₹{opt.driverPayout} &middot; Pickup ₹{opt.pickupPayout} &middot; Admin Margin ₹{opt.adminMargin}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
                className={openVerifyModal.approve ? 'btn btn-primary' : 'btn btn-danger'} 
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
                  <FaLightbulb size={15} style={{ color: '#eab308' }} />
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
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.3rem'
                            }}>
                              {v.isMandatoryUpdate ? <><FaExclamationTriangle size={11} /> Force Upgrade</> : <><FaCheck size={11} /> Optional</>}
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
                    <option value="WEB">WEB (Browser Dashboard)</option>
                    <option value="ANDROID">ANDROID (Driver / Customer App)</option>
                    <option value="IOS">IOS (Apple App Store)</option>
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
                    <span style={{ fontSize: '0.85rem', fontWeight: newVersionForm.isMandatoryUpdate ? 600 : 'normal', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      {newVersionForm.isMandatoryUpdate ? <><FaExclamationTriangle size={13} style={{ color: '#ef4444' }} /> Force Upgrade (Lock App until updated)</> : 'Optional Update (User can update later)'}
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
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><FaExclamationCircle size={13} style={{ color: '#ef4444' }} /> <strong>Strict Mode:</strong> Users on older versions will be blocked until they update.</span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><FaInfoCircle size={13} style={{ color: '#3b82f6' }} /> <strong>Flexible Mode:</strong> Users can continue using older versions or choose to update later.</span>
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
            notificationError ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)' }}>
                <FaExclamationTriangle size={24} style={{ color: '#ca8a04', marginBottom: '0.5rem' }} />
                <p style={{ margin: '0.25rem 0 1rem', fontWeight: 600 }}>{notificationError}</p>
                <button type="button" className="btn btn-secondary btn-sm" onClick={fetchDashboardData}>
                  Retry Connection
                </button>
              </div>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <FaSpinner size={24} className="pulse-icon" style={{ animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '1rem' }}>Connecting to Notification Service...</p>
              </div>
            )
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
                className={openSuspendModal.suspend ? 'btn btn-danger' : 'btn btn-primary'} 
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

      {/* Full Support Ticket Modal */}
      {selectedTicket && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === 'modal-overlay') setSelectedTicket(null); }}>
          <div className="modal-content" style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0 }}>{selectedTicket.subject}</h3>
                <span style={{ fontFamily: 'monospace', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Ticket #{selectedTicket.id}
                </span>
              </div>
              <button className="icon-btn" onClick={() => setSelectedTicket(null)}><FaTimes /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {loadingTicketDetail && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Loading full ticket details…</div>
              )}

              <div style={{
                padding: '0.9rem 1rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(99,102,241,0.06)',
                border: '1px solid rgba(99,102,241,0.2)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.6rem',
                fontSize: '0.85rem'
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Platform User ID</div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 800, color: '#4f46e5' }}>{selectedTicket.raisedByUserCode || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>User</div>
                  <div style={{ fontWeight: 700 }}>{selectedTicket.raisedByName} ({selectedTicket.raisedByRole?.replace('ROLE_', '')})</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email</div>
                  <div>{selectedTicket.raisedByEmail}</div>
                </div>
                {selectedTicket.raisedByPhone && (
                  <div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Phone</div>
                    <div>{selectedTicket.raisedByPhone}</div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span><strong>Category:</strong> {selectedTicket.category}</span>
                <span>&middot;</span>
                <span><strong>Status:</strong> {selectedTicket.status}</span>
                <span>&middot;</span>
                <span><strong>Raised:</strong> {new Date(selectedTicket.createdAt).toLocaleString('en-IN')}</span>
              </div>

              <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(0,0,0,0.05)', lineHeight: 1.65, fontSize: '0.92rem', whiteSpace: 'pre-wrap' }}>
                {selectedTicket.description}
              </div>

              <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                <label className="form-label" style={{ fontSize: '0.84rem', marginBottom: '0.4rem', display: 'block' }}>
                  <FaReply size={12} style={{ marginRight: 4, color: '#6366f1' }} />
                  Admin Reply
                </label>
                <textarea
                  className="form-input"
                  rows={3}
                  style={{ resize: 'vertical', fontSize: '0.88rem', lineHeight: 1.6 }}
                  placeholder="Type your reply to this ticket..."
                  value={ticketReplyMap[selectedTicket.id] ?? selectedTicket.adminReply ?? ''}
                  onChange={(e) => setTicketReplyMap(prev => ({ ...prev, [selectedTicket.id]: e.target.value }))}
                />
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    className="form-select"
                    style={{ flex: 1, minWidth: 160 }}
                    value={ticketStatusMap[selectedTicket.id] ?? selectedTicket.status}
                    onChange={(e) => setTicketStatusMap(prev => ({ ...prev, [selectedTicket.id]: e.target.value }))}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={ticketReplyLoading[selectedTicket.id]}
                    onClick={async () => {
                      const tid = selectedTicket.id;
                      const replyText = ticketReplyMap[tid] ?? selectedTicket.adminReply ?? '';
                      const replyStatus = ticketStatusMap[tid] ?? selectedTicket.status;
                      setTicketReplyLoading(prev => ({ ...prev, [tid]: true }));
                      try {
                        const res = await api.put(`/tickets/admin/${tid}/reply`, {
                          adminReply: replyText,
                          status: replyStatus,
                        });
                        const updated = res.data.data;
                        setSupportTickets(prev => prev.map(t => t.id === tid ? updated : t));
                        setSelectedTicket(updated);
                        showToast('success', 'Ticket updated successfully');
                      } catch (err) {
                        showToast('error', err.message || 'Failed to update ticket');
                      } finally {
                        setTicketReplyLoading(prev => ({ ...prev, [tid]: false }));
                      }
                    }}
                  >
                    {ticketReplyLoading[selectedTicket.id]
                      ? <FaSpinner size={14} style={{ animation: 'spin 1s linear infinite' }} />
                      : <><FaReply size={14} style={{ marginRight: 4 }} />Update Ticket</>}
                  </button>
                </div>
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
