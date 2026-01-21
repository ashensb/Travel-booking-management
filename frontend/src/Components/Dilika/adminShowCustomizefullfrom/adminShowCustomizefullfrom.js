import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';
import './adminShowCustomizefullfrom.css';

function AdminShowCustomizefullfrom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(null);
  const [notification, setNotification] = useState(null);

  // Load package data
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`http://localhost:5000/custom-packages/${id}`);
      setItem(res.data?.customPackage || null);
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load package details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) load();
  }, [id, load]);

  // Show notification with auto-dismiss
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Update package status
  const setStatus = async (status) => {
    setShowConfirmModal(null);
    try {
      setSaving(true);
      const normalized = status === 'approve' ? 'approved' : status === 'reject' ? 'rejected' : status;
      await axios.put(`http://localhost:5000/custom-packages/${id}/status`, { status: normalized });
      await load();
      showNotification(`Successfully marked as ${normalized}`, 'success');
      // Persist a notification so it appears on the central Notification page
      try {
        let title;
        if (normalized === 'approved') {
          title = 'Your Customized package is Approved';
        } else if (normalized === 'rejected') {
          title = 'Your Customized package is Rejected';
        } else if (item?.fullName) {
          title = `Package request for ${item.fullName} ${normalized}`;
        } else {
          title = `Your package is ${normalized}`;
        }
        const payload = {
          id: item?._id || id,
          title,
          status: normalized,
          priority: item?.priority || 'medium',
          notes: item?.title || item?.description || '',
          time: Date.now(),
          unread: true
        };
        const raw = localStorage.getItem('app_notifications');
        const arr = raw ? JSON.parse(raw) : [];
        arr.unshift(payload);
        localStorage.setItem('app_notifications', JSON.stringify(arr.slice(0, 50)));
      } catch (e) {
        // ignore localStorage issues
      }
    } catch (e) {
      showNotification(e.response?.data?.message || 'Failed to update status', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format date-time helper
  const formatDateTime = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate duration in days
  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Get status color scheme
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': 
        return { bg: '#dcfce7', border: '#16a34a', color: '#15803d' };
      case 'rejected': 
        return { bg: '#fee2e2', border: '#dc2626', color: '#b91c1c' };
      case 'pending': 
        return { bg: '#fef3c7', border: '#f59e0b', color: '#d97706' };
      default: 
        return { bg: '#f1f5f9', border: '#e2e8f0', color: '#0f172a' };
    }
  };

  // Notification Component
  const Notification = ({ message, type, onClose }) => (
    <div className={`notification notification-${type}`}>
      <div className="notification-content">
        <span className="notification-icon">
          {type === 'success' ? '✓' : '✕'}
        </span>
        <span className="notification-message">{message}</span>
      </div>
      <button className="notification-close" onClick={onClose}>×</button>
    </div>
  );

  // Confirm Modal Component
  const ConfirmModal = ({ action, onConfirm, onCancel }) => (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Confirm {action}</h3>
          <button className="modal-close" onClick={onCancel}>×</button>
        </div>
        <div className="modal-body">
          <div className={`modal-icon modal-icon-${action.toLowerCase()}`}>
            {action === 'Approve' ? '✓' : '✕'}
          </div>
          <p>Are you sure you want to <strong>{action.toLowerCase()}</strong> this package request?</p>
          <p className="modal-subtitle">This action will update the package status.</p>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
          <button 
            className={`btn-${action.toLowerCase()}`} 
            onClick={() => onConfirm(action.toLowerCase())}
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="btn-spinner"></span>
                Processing...
              </>
            ) : (
              `Yes, ${action}`
            )}
          </button>
        </div>
      </div>
    </div>
  );

  // Info Item Component
  const InfoItem = ({ label, value, icon, fullWidth = false }) => (
    <div className={`info-item ${fullWidth ? 'full-width' : ''}`}>
      <span className="info-label">
        {icon && <span className="info-icon">{icon}</span>}
        {label}
      </span>
      <span className="info-value">{value || '—'}</span>
    </div>
  );

  // Loading State
  if (loading) {
    return (
      <div>
        <UnifiedNav />
        <div className="packages-container">
          <div className="state-message">
            <div className="spinner"></div>
            <p>Loading package details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !item) {
    return (
      <div>
        <UnifiedNav />
        <div className="packages-container">
          <div className="state-message error">
            <div className="error-icon">⚠️</div>
            <h2>Oops! Something went wrong</h2>
            <p>{error || 'Package not found'}</p>
            <button className="btn-primary" onClick={() => navigate('/admin/custom-packages')}>
              ← Back to Packages
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusColors = getStatusColor(item.status);
  const duration = item.durationDays || calculateDuration(item.travelStartDate, item.travelEndDate);

  return (
    <div className="admin-package-page">
      <UnifiedNav />
      
      {/* Notification */}
      {notification && (
        <Notification 
          message={notification.message} 
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}

      <div className="packages-container">
        {/* Header */}
        <div className="packages-header">
          <div className="header-left">
            <button className="btn-back" onClick={() => navigate('/admin/custom-packages')}>
              ← Back
            </button>
            <div className="header-title-group">
              <h1>Custom Package Details</h1>
              <p className="header-subtitle">Review and manage package request</p>
            </div>
          </div>
          <div className="header-actions">
            <span 
              className="status-badge" 
              style={{ 
                background: statusColors.bg, 
                border: `1px solid ${statusColors.border}`, 
                color: statusColors.color 
              }}
            >
              {item.status}
            </span>
            {item.status?.toLowerCase() !== 'approved' && (
              <button 
                className="btn-approve" 
                onClick={() => setShowConfirmModal('Approve')} 
                disabled={saving}
              >
               
                Approve
              </button>
            )}
            {item.status?.toLowerCase() !== 'rejected' && (
              <button 
                className="btn-reject" 
                onClick={() => setShowConfirmModal('Reject')} 
                disabled={saving}
              >
                Reject
              </button>
            )}
          </div>
        </div>

        {/* Detail Card */}
        <div >
          {/* Customer Information */}
          <div className="card-section">
            <h2 className="section-title">
              <span className="section-icon">👤</span>
              Customer Information
            </h2>
            <div className="info-grid">
              <InfoItem label="Full Name" value={item.fullName} icon="👤" />
              <InfoItem label="Email" value={item.email} icon="📧" />
              <InfoItem label="Phone" value={item.phone} icon="📞" />
              <InfoItem label="Country" value={item.country} icon="🌍" />
            </div>
          </div>

          {/* Trip Details */}
          <div className="card-section">
            <h2 className="section-title">
              <span className="section-icon">✈️</span>
              Trip Details
            </h2>
            <div className="info-grid">
              <InfoItem label="Trip Type" value={item.tripType} icon="🎯" fullWidth />
              <InfoItem 
                label="Destinations" 
                value={(item.destinations || []).length > 0 ? item.destinations.join(', ') : null}
                icon="🗺️" 
                fullWidth 
              />
              {(item.otherDestinations && ((Array.isArray(item.otherDestinations) && item.otherDestinations.length) || (!Array.isArray(item.otherDestinations) && String(item.otherDestinations).trim()))) && (
                <InfoItem 
                  label="Other Destinations" 
                  value={Array.isArray(item.otherDestinations) ? item.otherDestinations.join(', ') : item.otherDestinations}
                  icon="➕" 
                  fullWidth 
                />
              )}
              <InfoItem label="Start Date" value={formatDate(item.travelStartDate)} icon="📅" />
              <InfoItem label="End Date" value={formatDate(item.travelEndDate)} icon="📅" />
              <InfoItem label="Duration" value={duration ? `${duration} days` : null} icon="⏱️" />
            </div>
          </div>

          {/* Traveller Information */}
          <div className="card-section">
            <h2 className="section-title">
              <span className="section-icon">👥</span>
              Traveller Information
            </h2>
            <div className="info-grid">
              <InfoItem label="Adults" value={item.numAdults || 0} icon="👨" />
              <InfoItem label="Children" value={item.numChildren || 0} icon="👶" />
              <InfoItem 
                label="Total Travellers" 
                value={item.totalVisitors ?? ((item.numAdults || 0) + (item.numChildren || 0))} 
                icon="👥" 
              />
            </div>
          </div>

          {/* Accommodation & Transport */}
          <div className="card-section">
            <h2 className="section-title">
              <span className="section-icon">🏨</span>
              Accommodation & Transport
            </h2>
            <div className="info-grid">
              <InfoItem label="Hotel Type" value={item.hotelType} icon="🏨" />
              <InfoItem label="Room Type" value={item.roomType} icon="🛏️" />
              <InfoItem label="Vehicle Type" value={item.vehicleType} icon="🚗" />
              <InfoItem label="Driver/Guide" value={item.withDriverGuide ? 'Yes' : 'No'} icon="👨‍✈️" />
            </div>
          </div>

          {/* Transfers */}
          <div className="card-section">
            <h2 className="section-title">
              <span className="section-icon">🚖</span>
              Transfers
            </h2>
            <div className="info-grid">
              <InfoItem label="Pickup Location" value={item.pickupLocation} icon="📍" />
              <InfoItem label="Pickup Date & Time" value={formatDateTime(item.pickupDateTime)} icon="🕒" />
              <InfoItem label="Drop Location" value={item.dropLocation} icon="📍" />
              <InfoItem label="Airport Pickup" value={item.airportPickup ? 'Yes' : 'No'} icon="✈️" />
            </div>
          </div>

          {/* Budget */}
          <div className="card-section">
            <h2 className="section-title">
              <span className="section-icon">💰</span>
              Budget
            </h2>
            <div className="info-grid">
              <InfoItem 
                label="Budget Range" 
                value={`${item.budgetMin || '—'} - ${item.budgetMax || '—'} ${item.currency || ''}`}
                icon="💵" 
                fullWidth
              />
            </div>
          </div>

          {/* Special Requirements */}
          {(item.specialRequirements || item.specialRequests) && (
            <div className="card-section">
              <h2 className="section-title">
                <span className="section-icon">📝</span>
                Special Requirements
              </h2>
              <div className="special-requirements">
                <p>{item.specialRequirements || item.specialRequests}</p>
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="card-section">
            <h2 className="section-title">
              <span className="section-icon">ℹ️</span>
              Metadata
            </h2>
            <div className="info-grid">
              <InfoItem label="Request ID" value={item._id || id} icon="🆔" fullWidth />
              <InfoItem label="Submitted On" value={formatDateTime(item.createdAt)} icon="📅" />
              <InfoItem label="Last Updated" value={formatDateTime(item.updatedAt)} icon="🔄" />
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirmModal && (
        <ConfirmModal
          action={showConfirmModal}
          onConfirm={setStatus}
          onCancel={() => setShowConfirmModal(null)}
        />
      )}
    </div>
  );
}

export default AdminShowCustomizefullfrom;