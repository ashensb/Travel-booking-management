import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';
import { useNavigate } from 'react-router-dom';
import './CustomPackages.css';

function CustomPackages() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0 });
  
  // Filtering and sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [selectedItems, setSelectedItems] = useState(new Set());

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('http://localhost:5000/custom-packages');
      setItems(Array.isArray(res.data?.customPackages) ? res.data.customPackages : []);
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load packages');
      console.error('Load error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Filter and sort items
  const filteredAndSortedItems = useMemo(() => {
    let filtered = [...items];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(it => 
        it.fullName?.toLowerCase().includes(term) ||
        it.email?.toLowerCase().includes(term) ||
        it.phone?.toLowerCase().includes(term) ||
        it.country?.toLowerCase().includes(term) ||
        (it.destinations || []).some(d => d.toLowerCase().includes(term))
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(it => it.status === statusFilter);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.createdAt || b.travelStartDate || 0) - new Date(a.createdAt || a.travelStartDate || 0);
        case 'date-asc':
          return new Date(a.createdAt || a.travelStartDate || 0) - new Date(b.createdAt || b.travelStartDate || 0);
        case 'name-asc':
          return (a.fullName || '').localeCompare(b.fullName || '');
        case 'name-desc':
          return (b.fullName || '').localeCompare(a.fullName || '');
        case 'budget-desc':
          return (b.budgetMax || 0) - (a.budgetMax || 0);
        case 'budget-asc':
          return (a.budgetMax || 0) - (b.budgetMax || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [items, searchTerm, statusFilter, sortBy]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/custom-packages/${id}/status`, { status });
      await load();
      alert(`Successfully marked as ${status}`);
    } catch (e) {
      alert(`Failed to update status: ${e.response?.data?.message || e.message}`);
    }
  };

  const deleteItem = async (id) => {
    const ok = window.confirm('Delete this request? Only pending and rejected requests can be deleted.');
    if (!ok) return;
    try {
      await axios.delete(`http://localhost:5000/custom-packages/${id}`);
      await load();
      alert('Deleted');
    } catch (e) {
      alert(`Failed to delete: ${e.response?.data?.message || e.message}`);
    }
  };

  const bulkUpdateSelected = async (status) => {
    if (selectedItems.size === 0) return alert('Please select items to update');
    const ok = window.confirm(`Mark ${selectedItems.size} selected requests as ${status}?`);
    if (!ok) return;

    setBulkLoading(true);
    setBulkProgress({ done: 0, total: selectedItems.size });
    let success = 0;

    const selectedArray = Array.from(selectedItems);
    for (let i = 0; i < selectedArray.length; i += 1) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await axios.put(`http://localhost:5000/custom-packages/${selectedArray[i]}/status`, { status });
        success += 1;
      } catch (e) {
        console.error(`Failed to update ${selectedArray[i]}:`, e);
      }
      setBulkProgress((p) => ({ ...p, done: p.done + 1 }));
    }

    setBulkLoading(false);
    setSelectedItems(new Set());
    await load();
    alert(`Bulk update complete: ${success}/${selectedArray.length} succeeded`);
  };

  const bulkUpdateAll = async (status) => {
    const itemsToUpdate = filteredAndSortedItems;
    if (itemsToUpdate.length === 0) return alert('No items to update');
    const ok = window.confirm(`Mark ALL (${itemsToUpdate.length}) visible requests as ${status}?`);
    if (!ok) return;

    setBulkLoading(true);
    setBulkProgress({ done: 0, total: itemsToUpdate.length });
    let success = 0;

    for (let i = 0; i < itemsToUpdate.length; i += 1) {
      const id = itemsToUpdate[i]._id;
      try {
        // eslint-disable-next-line no-await-in-loop
        await axios.put(`http://localhost:5000/custom-packages/${id}/status`, { status });
        success += 1;
      } catch (e) {
        console.error(`Failed to update ${id}:`, e);
      }
      setBulkProgress((p) => ({ ...p, done: p.done + 1 }));
    }

    setBulkLoading(false);
    await load();
    alert(`Bulk update complete: ${success}/${itemsToUpdate.length} succeeded`);
  };

  const toggleSelectItem = (id) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedItems.size === filteredAndSortedItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredAndSortedItems.map(it => it._id)));
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return '—';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved': return 'status-badge status-approved';
      case 'rejected': return 'status-badge status-rejected';
      case 'pending': return 'status-badge status-pending';
      default: return 'status-badge';
    }
  };

  return (
    <div>
        <UnifiedNav />
      <div className="packages-container">
        <div className="packages-header">
          <h1>Customized Packages</h1>
          <p className="packages-subtitle">Manage user travel package requests</p>
        </div>

        {/* Filters and Controls */}
        <div className="packages-controls">
          <div className="controls-row">
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, email, phone, country, or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            
            <select 
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <select 
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
              <option value="budget-desc">Highest Budget</option>
              <option value="budget-asc">Lowest Budget</option>
            </select>

            <button className="refresh-btn" onClick={load} disabled={loading}>
              🔄 Refresh
            </button>
          </div>

          {/* Bulk Actions */}
          <div className="bulk-actions">
            <div className="bulk-actions-left">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedItems.size === filteredAndSortedItems.length && filteredAndSortedItems.length > 0}
                  onChange={toggleSelectAll}
                  disabled={filteredAndSortedItems.length === 0}
                />
                <span>Select All ({filteredAndSortedItems.length})</span>
              </label>
              {selectedItems.size > 0 && (
                <span className="selected-count">{selectedItems.size} selected</span>
              )}
            </div>

            <div className="bulk-actions-buttons">
              <button 
                className="bulk-btn bulk-approve" 
                onClick={() => bulkUpdateSelected('approved')} 
                disabled={bulkLoading || selectedItems.size === 0}
              >
                Approve Selected
              </button>
              <button 
                className="bulk-btn bulk-reject" 
                onClick={() => bulkUpdateSelected('rejected')} 
                disabled={bulkLoading || selectedItems.size === 0}
              >
                Reject Selected
              </button>
              <button 
                className="bulk-btn bulk-pending" 
                onClick={() => bulkUpdateSelected('pending')} 
                disabled={bulkLoading || selectedItems.size === 0}
              >
                Pending Selected
              </button>
              
              <div className="bulk-divider"></div>

              <button 
                className="bulk-btn bulk-approve-all" 
                onClick={() => bulkUpdateAll('approved')} 
                disabled={bulkLoading}
              >
                Approve All Visible
              </button>
              <button 
                className="bulk-btn bulk-reject-all" 
                onClick={() => bulkUpdateAll('rejected')} 
                disabled={bulkLoading}
              >
                Reject All Visible
              </button>
            </div>
          </div>

          {bulkLoading && (
            <div className="bulk-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${(bulkProgress.done / bulkProgress.total) * 100}%` }}
                ></div>
              </div>
              <span className="progress-text">
                Processing {bulkProgress.done}/{bulkProgress.total}...
              </span>
            </div>
          )}
        </div>

        {/* Loading and Error States */}
        {loading && <div className="loading-state"><div className="spinner"></div><p>Loading packages...</p></div>}
        {error && <div className="error-state"><p>❌ {error}</p><button onClick={load}>Try Again</button></div>}

        {/* Results Info */}
        {!loading && !error && (
          <div className="results-info">
            Showing {filteredAndSortedItems.length} of {items.length} packages
          </div>
        )}

        {/* Packages Grid */}
        {!loading && !error && filteredAndSortedItems.length === 0 && (
          <div className="empty-state">
            <p>📦 No packages found</p>
            {(searchTerm || statusFilter !== 'all') && (
              <button onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}>
                Clear Filters
              </button>
            )}
          </div>
        )}

        {!loading && !error && filteredAndSortedItems.length > 0 && (
          <div className="packages-grid">
            {filteredAndSortedItems.map((it) => (
              <div key={it._id} className="package-card">
                <div className="package-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedItems.has(it._id)}
                    onChange={() => toggleSelectItem(it._id)}
                  />
                </div>

                <div className="package-content">
                  <div className="package-header-row">
                    <h2 className="package-title">{it.fullName}</h2>
                    <span className={getStatusBadgeClass(it.status)}>
                      {it.status || 'pending'}
                    </span>
                  </div>

                  <div className="trip-type-badge">{it.tripType || 'Custom Trip'}</div>

                  <div className="package-meta">
                    <div className="meta-item">
                      <span className="meta-icon">📧</span>
                      <span>{it.email}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-icon">📞</span>
                      <span>{it.phone}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-icon">🌍</span>
                      <span>{it.country}</span>
                    </div>
                  </div>

                  <div className="package-details">
                    {(it.destinations && it.destinations.length > 0) && (
                      <div className="detail-row">
                        <span className="detail-icon">🗺️</span>
                        <span><strong>Destinations:</strong> {it.destinations.join(', ')}</span>
                      </div>
                    )}

                    <div className="detail-row">
                      <span className="detail-icon">📅</span>
                      <span>
                        <strong>Travel:</strong> {formatDate(it.travelStartDate)} → {formatDate(it.travelEndDate)}
                        {it.durationDays && ` (${it.durationDays} days)`}
                      </span>
                    </div>

                    <div className="detail-row">
                      <span className="detail-icon">👥</span>
                      <span>
                        <strong>Travelers:</strong> {it.numAdults || 0} adults, {it.numChildren || 0} children
                      </span>
                    </div>

                    {(it.hotelType || it.roomType) && (
                      <div className="detail-row">
                        <span className="detail-icon">🏨</span>
                        <span>
                          <strong>Accommodation:</strong> {it.hotelType || '—'} — {it.roomType || '—'}
                        </span>
                      </div>
                    )}

                    {it.vehicleType && (
                      <div className="detail-row">
                        <span className="detail-icon">🚗</span>
                        <span>
                          <strong>Transport:</strong> {it.vehicleType}
                          {it.withDriverGuide && ' + Driver/Guide'}
                          {it.airportPickup && ' + Airport Pickup'}
                        </span>
                      </div>
                    )}

                    {/* travelSpeed removed */}

                    {(it.budgetMin || it.budgetMax) && (
                      <div className="detail-row">
                        <span className="detail-icon">💵</span>
                        <span>
                          <strong>Budget:</strong> {it.budgetMin || '—'} - {it.budgetMax || '—'} {it.currency || 'USD'}
                        </span>
                      </div>
                    )}

                    {(it.specialRequirements || it.specialRequests) && (
                      <div className="detail-row detail-notes">
                        <span className="detail-icon">📝</span>
                        <span>
                          <strong>Notes:</strong> {it.specialRequirements || it.specialRequests}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="package-actions">
                    <button 
                      className="action-btn action-view" 
                      onClick={() => navigate(`/admin/custom-packages/${it._id}`)}
                    >
                      View Details
                    </button>
                    <button 
                      className="action-btn action-approve" 
                      onClick={() => updateStatus(it._id, 'approved')}
                      disabled={it.status === 'approved'}
                    >
                      ✓ Approve
                    </button>
                    <button 
                      className="action-btn action-reject" 
                      onClick={() => updateStatus(it._id, 'rejected')}
                      disabled={it.status === 'rejected'}
                    >
                      ✗ Reject
                    </button>
                    <button 
                      className="action-btn action-pending" 
                      onClick={() => updateStatus(it._id, 'pending')}
                      disabled={it.status === 'pending'}
                    >
                      ⟳ Pending
                    </button>
                    <button 
                      className="action-btn action-delete" 
                      onClick={() => deleteItem(it._id)}
                      disabled={it.status !== 'pending' && it.status !== 'rejected'}
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomPackages;