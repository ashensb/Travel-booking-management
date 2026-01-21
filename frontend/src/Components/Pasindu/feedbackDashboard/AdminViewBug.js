import React, { useEffect, useState } from 'react';
import './AdminViewBug.css';
import { useNavigate } from 'react-router-dom';

function AdminViewBug({ id }) {
  const navigate = useNavigate();
  const [bug, setBug] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [notes, setNotes] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState('');
  const [updatePreview, setUpdatePreview] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  useEffect(() => {
    const fetchBug = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`http://localhost:5000/allbugs/${id}`);
        if (!res.ok) throw new Error('Unable to fetch bug');
        const data = await res.json();
        const bugData = data.allBug || data.bug || data;
        setBug(bugData);
        setStatus(bugData.status || 'pending');
        setPriority(bugData.priority || 'medium');
        setNotes(bugData.notes || '');
      } catch (e) {
        setError(e.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchBug();
  }, [id]);

  const handleStatusUpdate = async () => {
    setUpdateLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/allbugs/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, priority, notes })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        // update local state
        setBug(prev => ({ ...prev, status, priority, notes }));
        // clear previous errors and show success
        setUpdateError('');
        setUpdateSuccess('Bug updated successfully!');
        // show inline preview/details to the user (no navigation)
        const title = bug?.title || data?.allBug?.title || 'Bug Update';
        const payload = { id, title, status, priority, notes, time: new Date().toISOString() };
        setUpdatePreview(payload);
        try {
          const raw = localStorage.getItem('app_notifications');
          const arr = raw ? JSON.parse(raw) : [];
          arr.unshift(payload);
          localStorage.setItem('app_notifications', JSON.stringify(arr.slice(0, 50)));
        } catch (e) {
          // ignore localStorage errors
        }
        // auto-clear success after a short while
        setTimeout(() => setUpdateSuccess(''), 3500);
        // auto-hide preview after 10s
        setTimeout(() => setUpdatePreview(null), 10000);
      } else {
        const text = await res.text().catch(() => 'Update failed');
        throw new Error(text || 'Update failed');
      }
    } catch (e) {
      // show inline error instead of alert
      setUpdateSuccess('');
      setUpdateError('Failed to update bug. Please try again.');
      // also include server message if any
      if (e?.message) setUpdateError(prev => prev + (prev ? ' — ' : '') + e.message);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`http://localhost:5000/allbugs/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        alert('Bug deleted successfully!');
        navigate(-1);
      } else {
        throw new Error('Delete failed');
      }
    } catch (e) {
      alert('Failed to delete bug. Please try again.');
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const exportToPDF = () => {
    if (!bug) return alert('No bug to export');
    const accent = '#4f46e5';
    const escape = (s) => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

    const html = `
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Bug - ${escape(bug.title || 'Untitled')}</title>
        <style>
          body{font-family:Arial,Helvetica,sans-serif;color:#222;padding:18px;background:#fff}
          .doc{max-width:900px;margin:0 auto}
          .hdr{padding:18px;border-radius:8px;background:linear-gradient(90deg, ${accent}, #06b6d4);color:#fff;margin-bottom:12px}
          .hdr .title{font-size:18px;font-weight:800}
          .section{background:#fff;border-radius:6px;padding:12px;margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,0.06)}
          table{width:100%;border-collapse:collapse}
          td{padding:8px;vertical-align:top}
          .label{font-weight:700;color:#333;width:160px}
          .desc{white-space:pre-wrap}
          img{max-width:100%;height:auto;border-radius:6px}
        </style>
      </head>
      <body>
        <div class="doc">
          <div class="hdr">
            <div class="title">Bug Report - ${escape(bug.title || 'Untitled')}</div>
            <div style="margin-top:6px;font-size:13px;opacity:0.95">Generated: ${escape(new Date().toLocaleString())}</div>
          </div>

          <div class="section">
            <table>
              <tr><td class="label">Reporter</td><td>${escape(bug.name || '—')}</td></tr>
              <tr><td class="label">Email</td><td>${escape(bug.email || '—')}</td></tr>
              <tr><td class="label">Device/Browser</td><td>${escape(bug.device || '—')}</td></tr>
              <tr><td class="label">Urgency</td><td>${escape(bug.urgency || '—')}</td></tr>
              <tr><td class="label">Reported On</td><td>${escape(bug.createdAt ? new Date(bug.createdAt).toLocaleString() : '—')}</td></tr>
            </table>
          </div>

          <div class="section">
            <h3 style="margin-top:0">Description</h3>
            <div class="desc">${escape(bug.description || 'No description provided')}</div>
          </div>

          ${bug.photo ? `<div class="section"><h3 style="margin-top:0">Attachment</h3><img src="${getImageUrl(bug.photo)}" alt="attachment"/></div>` : ''}

        </div>
        <script>window.onload=function(){ setTimeout(()=>{ window.print(); }, 300); };</script>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    if (!win) return alert('Pop-up blocked. Allow pop-ups to export PDF.');
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  const getImageUrl = (src) => {
    if (!src) return '';
    if (src.startsWith('http')) return src;
    
    // Handle different photo path formats
    if (src.startsWith('uploads/')) {
      // Already has uploads/ prefix
      return `http://localhost:5000/${src}`;
    } else if (src.includes('\\')) {
      // Full Windows path - extract filename
      const filename = src.split('\\').pop();
      return `http://localhost:5000/uploads/${filename}`;
    } else {
      // Just filename
      return `http://localhost:5000/uploads/${src}`;
    }
  };

  const getUrgencyColor = (urgency) => {
    const colors = {
      critical: '#ef4444',
      high: '#f59e0b',
      medium: '#3b82f6',
      low: '#10b981'
    };
    return colors[urgency?.toLowerCase()] || '#6b7280';
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { bg: '#fef3c7', color: '#92400e', label: 'Pending' },
      'in-progress': { bg: '#dbeafe', color: '#1e40af', label: 'In Progress' },
      resolved: { bg: '#d1fae5', color: '#065f46', label: 'Resolved' },
      closed: { bg: '#e5e7eb', color: '#374151', label: 'Closed' }
    };
    return badges[status] || badges.pending;
  };

 

  if (error) {
    return (
      <div className="admin-view-bug-page">
        <div className="admin-view-bug-container">
          <div className="admin-view-bug-error-state">
            <div className="admin-view-bug-error-icon">⚠️</div>
            <h2>Error Loading Bug</h2>
            <p>{error}</p>
            <button className="admin-view-bug-btn admin-view-bug-btn-primary" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!bug) {
    return (
      <div className="admin-view-bug-page">
        <div className="admin-view-bug-container">
          <div className="admin-view-bug-empty-state">
            <div className="admin-view-bug-empty-icon">🔍</div>
            <h2>Bug Not Found</h2>
            <p>The bug you're looking for doesn't exist or has been removed.</p>
            <button className="admin-view-bug-btn admin-view-bug-btn-primary" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadge(status);

  return (
    <div className="admin-view-bug-page">
      <div className="admin-view-bug-container">
        {/* Header */}
        <div className="admin-view-bug-header">
          <button className="admin-view-bug-back-btn" onClick={() => navigate(-1)}>
            ← Back to List
          </button>
          <div className="admin-view-bug-header-actions">
            <button 
              className="admin-view-bug-btn" 
              onClick={exportToPDF}
              style={{ marginRight: 8 }}
            >
              📄 Export PDF
            </button>
            <button 
              className="dlt" 
              onClick={() => setShowDeleteModal(true)}
            >
               Delete Bug
            </button>
          </div>
        </div>

        {/* Title Section */}
        <div className="admin-view-bug-title-section">
          <h1 className="admin-view-bug-page-title">Bug Report Details</h1>
          <div className="admin-view-bug-meta-info">
            <span className="admin-view-bug-badge" style={{ 
              background: statusBadge.bg, 
              color: statusBadge.color 
            }}>
              {statusBadge.label}
            </span>
            <span className="admin-view-bug-meta-date">
              📅 {bug.createdAt ? new Date(bug.createdAt).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="admin-view-bug-content-grid">
          {/* Left Column - Bug Details */}
          <div className="admin-view-bug-main-column">
            {/* Bug Information Card */}
            <div className="admin-view-bug-card">
              <div className="admin-view-bug-card-header">
                <h2 className="admin-view-bug-card-title">Bug Information</h2>
                <div 
                  className="admin-view-bug-urgency-badge" 
                  style={{ background: getUrgencyColor(bug.urgency) }}
                >
                  {bug.urgency || 'Medium'} Priority
                </div>
              </div>

              <div className="admin-view-bug-info-grid">
                <div className="admin-view-bug-info-item">
                  <span className="admin-view-bug-info-label">Title</span>
                  <span className="admin-view-bug-info-value">{bug.title || 'Untitled Bug'}</span>
                </div>

                <div className="admin-view-bug-info-item">
                  <span className="admin-view-bug-info-label">Reporter Name</span>
                  <span className="admin-view-bug-info-value">{bug.name || '—'}</span>
                </div>

                <div className="admin-view-bug-info-item">
                  <span className="admin-view-bug-info-label">Email</span>
                  <span className="admin-view-bug-info-value">
                    {bug.email ? (
                      <a href={`mailto:${bug.email}`} className="admin-view-bug-email-link">
                        {bug.email}
                      </a>
                    ) : '—'}
                  </span>
                </div>

                <div className="admin-view-bug-info-item">
                  <span className="admin-view-bug-info-label">Device/Browser</span>
                  <span className="admin-view-bug-info-value">{bug.device || '—'}</span>
                </div>

                <div className="admin-view-bug-info-item">
                  <span className="admin-view-bug-info-label">Urgency Level</span>
                  <span className="admin-view-bug-info-value">
                    <span 
                      className="admin-view-bug-urgency-dot" 
                      style={{ background: getUrgencyColor(bug.urgency) }}
                    ></span>
                    {bug.urgency || 'Not specified'}
                  </span>
                </div>

                <div className="admin-view-bug-info-item">
                  <span className="admin-view-bug-info-label">Reported On</span>
                  <span className="admin-view-bug-info-value">
                    {bug.createdAt ? new Date(bug.createdAt).toLocaleString() : '—'}
                  </span>
                </div>
              </div>

              <div className="admin-view-bug-description-section">
                <h3 className="admin-view-bug-section-subtitle">Description</h3>
                <div className="admin-view-bug-description-content">
                  {bug.description || 'No description provided'}
                </div>
              </div>

              {/* Screenshot/Attachment */}
              {bug.photo && (
                <div className="admin-view-bug-attachment-section">
                  <h3 className="admin-view-bug-section-subtitle">Attachment</h3>
                  <div className="admin-view-bug-image-container">
                    <img 
                      src={getImageUrl(bug.photo)} 
                      alt="Bug screenshot" 
                      className="admin-view-bug-image"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Status Management */}
          <div className="admin-view-bug-sidebar-column">
            {/* Status Update Card */}
            <div className="admin-view-bug-card">
              <h3 className="admin-view-bug-card-title">Status Management</h3>
              
              <div className="admin-view-bug-form-group">
                <label className="admin-view-bug-form-label">Current Status</label>
                <select 
                  className="admin-view-bug-form-select" 
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="admin-view-bug-form-group">
                <label className="admin-view-bug-form-label">Priority Level</label>
                <select 
                  className="admin-view-bug-form-select" 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="admin-view-bug-form-group">
                <label className="admin-view-bug-form-label">Internal Notes</label>
                <textarea 
                  className="admin-view-bug-form-textarea" 
                  rows="4"
                  placeholder="Add notes about this bug..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                ></textarea>
              </div>

              <button 
                className="sv"
                onClick={handleStatusUpdate}
                disabled={updateLoading}
              >
                {updateLoading ? 'Saving...' : ' Save Changes'}
              </button>
              {updateError && (
                <div className="admin-view-bug-update-error" style={{ color: '#b91c1c', marginTop: 10 }}>
                  {updateError}
                </div>
              )}
              {updateSuccess && (
                <div className="admin-view-bug-update-success" style={{ color: '#065f46', marginTop: 10 }}>
                  {updateSuccess}
                </div>
              )}
              {updatePreview && (
                <div className="admin-view-bug-update-preview" style={{ marginTop: 12, border: '1px solid #e5e7eb', padding: 10, borderRadius: 6, background: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>Update Preview</strong>
                    <button className="admin-view-bug-btn" onClick={() => setUpdatePreview(null)} style={{ padding: '2px 8px' }}>✕</button>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontWeight: 700 }}>{updatePreview.title}</div>
                    <div style={{ marginTop: 6 }}><span style={{ fontWeight:600 }}>Status:</span> {updatePreview.status}</div>
                    <div style={{ marginTop: 4 }}><span style={{ fontWeight:600 }}>Priority:</span> {updatePreview.priority}</div>
                    <div style={{ marginTop: 6 }}><span style={{ fontWeight:600 }}>Notes:</span>
                      <div style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{updatePreview.notes || '—'}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Stats Card */}
            <div className="card stats-card">
              <h3 className="admin-view-bug-card-title">Quick Info</h3>
              <div className="admin-view-bug-stat-item">
                <span className="admin-view-bug-stat-label">Bug ID</span>
                <span className="admin-view-bug-stat-value">#{bug._id?.slice(-6) || 'N/A'}</span>
              </div>
              <div className="admin-view-bug-stat-item">
                <span className="admin-view-bug-stat-label">Days Open</span>
                <span className="admin-view-bug-stat-value">
                  {bug.createdAt ? 
                    Math.floor((Date.now() - new Date(bug.createdAt)) / (1000 * 60 * 60 * 24)) 
                    : 'N/A'} days
                </span>
              </div>
              <div className="admin-view-bug-stat-item">
                <span className="admin-view-bug-stat-label">Last Updated</span>
                <span className="admin-view-bug-stat-value">
                  {bug.updatedAt ? new Date(bug.updatedAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="admin-view-bug-modal-overlay" onClick={() => setShowDeleteModal(false)}>
            <div className="admin-view-bug-modal" onClick={(e) => e.stopPropagation()}>
              <div className="admin-view-bug-modal-header">
                <h3>Confirm Deletion</h3>
                <button 
                  className="admin-view-bug-modal-close" 
                  onClick={() => setShowDeleteModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="admin-view-bug-modal-body">
                <p>Are you sure you want to delete this bug report? This action cannot be undone.</p>
                <div className="admin-view-bug-modal-info">
                  <strong>Bug Title:</strong> {bug.title || 'Untitled'}
                </div>
              </div>
              <div className="admin-view-bug-modal-footer">
                <button 
                  className="admin-view-bug-btn admin-view-bug-btn-secondary" 
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button 
                  className="admin-view-bug-btn admin-view-bug-btn-danger" 
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete Bug'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminViewBug;