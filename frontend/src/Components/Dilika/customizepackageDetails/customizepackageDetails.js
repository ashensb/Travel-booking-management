import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Nav } from 'react-bootstrap';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';
import './customizepackageDetails.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function CustomizePackageDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State management
  const [item, setItem] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  // Constants
  const countries = useMemo(() => [
    'Sri Lanka', 'India', 'United Kingdom', 'United States', 
    'Australia', 'Germany', 'France', 'Canada', 'Japan'
  ], []);

  const destinationsList = useMemo(() => [
    'Colombo', 'Kandy', 'Galle', 'Ella', 'Nuwara Eliya', 
    'Sigiriya', 'Anuradhapura', 'Trincomalee'
  ], []);

  const tripTypes = useMemo(() => [
    'Honeymoon', 'Family', 'Adventure', 'Cultural', 'Beach', 'Solo'
  ], []);

  const hotelTypes = useMemo(() => ['Budget', 'Standard', 'Luxury'], []);
  const roomTypes = useMemo(() => ['Single', 'Double', 'Family', 'Suite'], []);
  const vehicleTypes = useMemo(() => ['Car', 'Van', 'Mini Bus'], []);
  // travelSpeed removed per request
  const currencies = useMemo(() => ['USD', 'GBP', 'EUR', 'LKR'], []);

  // Status configurations
  const statusConfig = {
    pending: { bg: '#fef3c7', border: '#fde68a', color: '#92400e', label: 'Pending Review' },
    approved: { bg: '#d1fae5', border: '#a7f3d0', color: '#065f46', label: 'Approved' },
    rejected: { bg: '#fee2e2', border: '#fecaca', color: '#991b1b', label: 'Rejected' }
  };

  // Load package data
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API_BASE_URL}/custom-packages/${id}`);
      const packageData = res.data?.customPackage || null;
      setItem(packageData);
      setForm(packageData || {});
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load package');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) load();
  }, [id, load]);

  // Form validation
  const validateForm = useCallback(() => {
    const errors = {};
    
    if (!form.fullName?.trim()) errors.fullName = 'Full name is required';
    if (!form.email?.trim()) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Invalid email format';
    if (!form.phone?.trim()) errors.phone = 'Phone number is required';
    if (!form.country) errors.country = 'Country is required';
    if (!form.destinations?.length) errors.destinations = 'Select at least one destination';
    if (!form.travelStartDate) errors.travelStartDate = 'Start date is required';
    if (!form.travelEndDate) errors.travelEndDate = 'End date is required';
    if (form.travelStartDate && form.travelEndDate && new Date(form.travelStartDate) > new Date(form.travelEndDate)) {
      errors.travelEndDate = 'End date must be after start date';
    }
    if (!form.numAdults || form.numAdults < 1) errors.numAdults = 'At least one adult required';
    if (!form.tripType) errors.tripType = 'Trip type is required';
    if (form.budgetMin && form.budgetMax && Number(form.budgetMin) > Number(form.budgetMax)) {
      errors.budgetMax = 'Max budget must be greater than min budget';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [form]);

  // Form handlers
  const onChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  }, [validationErrors]);

  const onToggleDestination = useCallback((destination) => {
    setForm((prev) => {
      const destinations = new Set(prev.destinations || []);
      if (destinations.has(destination)) {
        destinations.delete(destination);
      } else {
        destinations.add(destination);
      }
      return { ...prev, destinations: Array.from(destinations) };
    });
  }, []);

  // Save changes
  const save = async () => {
    if (!validateForm()) {
      alert('Please fix validation errors before saving');
      return;
    }

    try {
      setSaving(true);
      await axios.put(`${API_BASE_URL}/custom-packages/${id}`, form);
      await load();
      setEdit(false);
      alert('Changes saved successfully!');
    } catch (e) {
      const errorMsg = e.response?.data?.message || 'Failed to save. Note: you can only edit while status is pending.';
      alert(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  // Delete package
  const remove = async () => {
    if (!window.confirm('Are you sure you want to delete this package request? This action cannot be undone.')) {
      return;
    }
    
    try {
      await axios.delete(`${API_BASE_URL}/custom-packages/${id}`);
      alert('Package request deleted successfully');
      navigate('/');
    } catch (e) {
      const errorMsg = e.response?.data?.message || 'Failed to delete. Note: you can only delete while status is pending.';
      alert(errorMsg);
    }
  };

  // Book package
  const bookNow = () => {
    if (!item || item.status !== 'approved') {
      alert('Your customized package must be approved by admin before booking.');
      return;
    }

    // Build a normalized package payload for the booking page
    const normalized = {
      packageId: id,
      packageName: item.packageName || item.title || `Custom Package #${id}`,
      price: (typeof item.budgetMax === 'number' ? item.budgetMax : parseFloat(String(item.budgetMax || item.price || 0).replace(/[^0-9.]/g, ''))) || 0,
      vehicleType: item.vehicleType || item.vehicle || '',
      maxVisitors: item.numAdults || item.maxVisitors || null,
      packageNotes: item.specialRequests || item.description || '',
    };

    // Try to include any logged-in user info so AddBooking can prefill contact fields
    let userState = null;
    try {
      const stored = localStorage.getItem('userInfo') || localStorage.getItem('user');
      if (stored) {
        const parsed = JSON.parse(stored);
        const u = parsed?.user || parsed;
        userState = {
          name: u?.name || u?.fullName || '',
          email: u?.email || u?.gmail || '',
          phone: u?.phone || u?.phoneNumber || ''
        };
      }
    } catch (_) {}

    navigate('/bookings/add', { state: { packageData: normalized, user: userState } });
  };

  // Format date for display
  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Render loading state
  if (loading) {
    return (
      <div>
        <UnifiedNav />
        <div className="packages-container">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your package details...</p>
          </div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error || !item) {
    return (
      <div>
        <UnifiedNav />
        <div className="packages-container">
          <div className="error-state">
            <span className="error-icon">⚠️</span>
            <p>{error || 'Package not found'}</p>
            <button className="package-btn" onClick={() => navigate('/')}>
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const status = statusConfig[item.status] || statusConfig.pending;
  const isEditable = item.status === 'pending';

  return (
    <div>
      <Nav />
      <div className="packages-container">
        <div className="packages-header">
          <div>
            <h1>My Customized Package</h1>
            <p className="header-subtitle">Request ID: #{id}</p>
          </div>
          <div className="header-actions">
            <span 
              className="status-badge" 
              style={{ 
                background: status.bg, 
                border: `1px solid ${status.border}`, 
                color: status.color 
              }}
            >
              {status.label}
            </span>
            {item.status === 'approved' && (
              <button className="package-btn btn-success" onClick={bookNow}>
                🎯 Book Now
              </button>
            )}
            <button 
              className="package-btn btn-primary" 
              onClick={() => setEdit((v) => !v)} 
              disabled={!isEditable}
              title={!isEditable ? 'Editable only while pending' : 'Edit your request'}
            >
              {edit ? '✕ Cancel' : '✏️ Edit'}
            </button>
            <button 
              className="package-btn btn-danger" 
              onClick={remove} 
              disabled={!isEditable}
              title={!isEditable ? 'Deletable only while pending' : 'Delete this request'}
            >
              🗑️ Delete
            </button>
          </div>
        </div>

        {!edit ? (
          <div className="package-card">
            <div className="card-section">
              <h2 className="section-title">👤 Traveler Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Name</span>
                  <span className="info-value">{item.fullName}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Trip Type</span>
                  <span className="info-value">{item.tripType}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">{item.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Phone</span>
                  <span className="info-value">{item.phone}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Country</span>
                  <span className="info-value">{item.country}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Travelers</span>
                  <span className="info-value">
                    {item.numAdults || 0} Adult{item.numAdults !== 1 ? 's' : ''}, {item.numChildren || 0} Child{item.numChildren !== 1 ? 'ren' : ''}
                  </span>
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">🗺️ Itinerary</h2>
              <div className="info-grid">
                <div className="info-item full-width">
                  <span className="info-label">Destinations</span>
                  <span className="info-value">
                    {(item.destinations || []).join(', ') || '—'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Start Date</span>
                  <span className="info-value">{formatDate(item.travelStartDate)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">End Date</span>
                  <span className="info-value">{formatDate(item.travelEndDate)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Duration</span>
                  <span className="info-value">{item.durationDays || '—'} days</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Travel Speed</span>
                  {/* travelSpeed removed */}
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">🏨 Accommodation</h2>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Hotel Type</span>
                  <span className="info-value">{item.hotelType || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Room Type</span>
                  <span className="info-value">{item.roomType || '—'}</span>
                </div>
                <div className="info-item full-width">
                  <span className="info-label">Special Requirements</span>
                  <span className="info-value">{item.specialRequirements || '—'}</span>
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">🚗 Transportation</h2>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Vehicle Type</span>
                  <span className="info-value">{item.vehicleType || '—'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Driver/Guide</span>
                  <span className="info-value">{item.withDriverGuide ? 'Yes' : 'No'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Airport Pickup</span>
                  <span className="info-value">{item.airportPickup ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">💰 Budget</h2>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Budget Range</span>
                  <span className="info-value">
                    {item.budgetMin || '—'} - {item.budgetMax || '—'} {item.currency || ''}
                  </span>
                </div>
              </div>
            </div>

            {item.specialRequests && (
              <div className="card-section">
                <h2 className="section-title">📝 Special Requests</h2>
                <p className="special-requests">{item.specialRequests}</p>
              </div>
            )}
          </div>
        ) : (
          <form className="package-card edit-form" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="card-section">
              <h2 className="section-title">👤 Traveler Information</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label>Full Name *</label>
                  <input name="fullName" value={form.fullName || ''} onChange={onChange} type="text" className={validationErrors.fullName ? 'error' : ''} />
                  {validationErrors.fullName && <span className="error-message">{validationErrors.fullName}</span>}
                </div>
                <div className="form-field">
                  <label>Email Address *</label>
                  <input name="email" value={form.email || ''} onChange={onChange} type="email" className={validationErrors.email ? 'error' : ''} />
                  {validationErrors.email && <span className="error-message">{validationErrors.email}</span>}
                </div>
                <div className="form-field">
                  <label>Phone Number *</label>
                  <input name="phone" value={form.phone || ''} onChange={onChange} type="tel" className={validationErrors.phone ? 'error' : ''} />
                  {validationErrors.phone && <span className="error-message">{validationErrors.phone}</span>}
                </div>
                <div className="form-field">
                  <label>Country *</label>
                  <select name="country" value={form.country || ''} onChange={onChange} className={validationErrors.country ? 'error' : ''}>
                    <option value="">Select country...</option>
                    {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {validationErrors.country && <span className="error-message">{validationErrors.country}</span>}
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">🗺️ Itinerary</h2>
              <div className="form-field">
                <label>Destination(s) *</label>
                <div className="checkbox-grid">
                  {destinationsList.map((d) => (
                    <label key={d} className="checkbox-label">
                      <input type="checkbox" checked={(form.destinations || []).includes(d)} onChange={() => onToggleDestination(d)} />
                      <span>{d}</span>
                    </label>
                  ))}
                </div>
                {validationErrors.destinations && <span className="error-message">{validationErrors.destinations}</span>}
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Travel Start Date *</label>
                  <input type="date" name="travelStartDate" value={form.travelStartDate ? String(form.travelStartDate).substring(0, 10) : ''} onChange={onChange} className={validationErrors.travelStartDate ? 'error' : ''} />
                  {validationErrors.travelStartDate && <span className="error-message">{validationErrors.travelStartDate}</span>}
                </div>
                <div className="form-field">
                  <label>Travel End Date *</label>
                  <input type="date" name="travelEndDate" value={form.travelEndDate ? String(form.travelEndDate).substring(0, 10) : ''} onChange={onChange} className={validationErrors.travelEndDate ? 'error' : ''} />
                  {validationErrors.travelEndDate && <span className="error-message">{validationErrors.travelEndDate}</span>}
                </div>
                <div className="form-field">
                  <label>Duration (days)</label>
                  <input type="number" name="durationDays" value={form.durationDays || ''} onChange={onChange} min="1" />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Number of Adults *</label>
                  <input type="number" name="numAdults" value={form.numAdults || ''} onChange={onChange} min="1" className={validationErrors.numAdults ? 'error' : ''} />
                  {validationErrors.numAdults && <span className="error-message">{validationErrors.numAdults}</span>}
                </div>
                <div className="form-field">
                  <label>Number of Children</label>
                  <input type="number" name="numChildren" value={form.numChildren || ''} onChange={onChange} min="0" />
                </div>
                <div className="form-field">
                  <label>Type of Trip *</label>
                  <select name="tripType" value={form.tripType || ''} onChange={onChange} className={validationErrors.tripType ? 'error' : ''}>
                    <option value="">Select type...</option>
                    {tripTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {validationErrors.tripType && <span className="error-message">{validationErrors.tripType}</span>}
                </div>
              </div>

            </div>

            <div className="card-section">
              <h2 className="section-title">🏨 Accommodation</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label>Hotel Type</label>
                  <select name="hotelType" value={form.hotelType || ''} onChange={onChange}>
                    <option value="">Select type...</option>
                    {hotelTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label>Room Type</label>
                  <select name="roomType" value={form.roomType || ''} onChange={onChange}>
                    <option value="">Select type...</option>
                    {roomTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label>Special Requirements</label>
                  <input type="text" name="specialRequirements" value={form.specialRequirements || ''} onChange={onChange} placeholder="e.g., wheelchair accessible" />
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">🚗 Transportation</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label>Vehicle Type</label>
                  <select name="vehicleType" value={form.vehicleType || ''} onChange={onChange}>
                    <option value="">Select vehicle...</option>
                    {vehicleTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label className="checkbox-label inline">
                    <input type="checkbox" name="withDriverGuide" checked={!!form.withDriverGuide} onChange={onChange} />
                    <span>With Driver / Guide</span>
                  </label>
                </div>
                <div className="form-field">
                  <label className="checkbox-label inline">
                    <input type="checkbox" name="airportPickup" checked={!!form.airportPickup} onChange={onChange} />
                    <span>Airport Pickup</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">💰 Budget</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label>Minimum Budget</label>
                  <input type="number" name="budgetMin" value={form.budgetMin || ''} onChange={onChange} min="0" />
                </div>
                <div className="form-field">
                  <label>Maximum Budget</label>
                  <input type="number" name="budgetMax" value={form.budgetMax || ''} onChange={onChange} min="0" className={validationErrors.budgetMax ? 'error' : ''} />
                  {validationErrors.budgetMax && <span className="error-message">{validationErrors.budgetMax}</span>}
                </div>
                <div className="form-field">
                  <label>Currency</label>
                  <select name="currency" value={form.currency || ''} onChange={onChange}>
                    <option value="">Select...</option>
                    {currencies.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="card-section">
              <h2 className="section-title">📝 Special Requests</h2>
              <div className="form-field">
                <textarea name="specialRequests" value={form.specialRequests || ''} onChange={onChange} rows="4" placeholder="Any additional requests or information..." />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="package-btn btn-success" disabled={saving}>{saving ? '💾 Saving...' : '💾 Save Changes'}</button>
              <button type="button" className="package-btn" onClick={() => setEdit(false)}>Cancel</button>
              <button type="button" className="package-btn btn-danger" onClick={remove}>🗑️ Delete Request</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default CustomizePackageDetails;