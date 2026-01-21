import React, { useEffect, useState } from 'react';
import './AdminViewComplaint.css';
import { useNavigate } from 'react-router-dom';

function AdminViewComplaint({ id }) {
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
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
    const fetchComplaint = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`http://localhost:5000/allcomplaints/${id}`);
        if (!res.ok) throw new Error('Unable to fetch complaint');
        const data = await res.json();
        const complaintData = data.allComplaint || data.complaint || data;
        setComplaint(complaintData);
        setStatus(complaintData.status || 'pending');
        setPriority(complaintData.priority || 'medium');
        setNotes(complaintData.notes || '');
      } catch (e) {
        setError(e.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchComplaint();
  }, [id]);

  const handleStatusUpdate = async () => {
    setUpdateLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/allcomplaints/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, priority, notes })
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setComplaint(prev => ({ ...prev, status, priority, notes }));
        setUpdateError('');
        setUpdateSuccess('Complaint updated successfully!');

        const payload = { id, title: complaint?.title || data?.allComplaint?.title || 'Complaint Update', status, priority, notes, time: new Date().toISOString() };
        setUpdatePreview(payload);
        try {
          const raw = localStorage.getItem('app_notifications');
          const arr = raw ? JSON.parse(raw) : [];
          arr.unshift(payload);
          localStorage.setItem('app_notifications', JSON.stringify(arr.slice(0, 50)));
        } catch (e) {
          // ignore storage errors
        }

        setTimeout(() => setUpdateSuccess(''), 3500);
        setTimeout(() => setUpdatePreview(null), 10000);
      } else {
        const text = await res.text().catch(() => 'Update failed');
        throw new Error(text || 'Update failed');
      }
    } catch (e) {
      setUpdateSuccess('');
      setUpdateError('Failed to update complaint. Please try again.');
      if (e?.message) setUpdateError(prev => prev + (prev ? ' — ' : '') + e.message);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`http://localhost:5000/allcomplaints/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        alert('Complaint deleted successfully!');
        navigate(-1);
      } else {
        throw new Error('Delete failed');
      }
    } catch (e) {
      alert('Failed to delete complaint. Please try again.');
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const exportToPDF = () => {
    if (!complaint) return alert('No complaint to export');
    const accent = '#4f46e5';
    const escape = (s) => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

    const html = `
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Complaint - ${escape(complaint.title || 'Untitled')}</title>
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
            <div class="title">Complaint - ${escape(complaint.title || 'Untitled')}</div>
            <div style="margin-top:6px;font-size:13px;opacity:0.95">Generated: ${escape(new Date().toLocaleString())}</div>
          </div>

          <div class="section">
            <table>
              <tr><td class="label">Reporter</td><td>${escape(complaint.name || '—')}</td></tr>
              <tr><td class="label">Email</td><td>${escape(complaint.email || '—')}</td></tr>
              <tr><td class="label">Subject</td><td>${escape(complaint.subject || '—')}</td></tr>
              <tr><td class="label">Incident</td><td>${escape(complaint.incidentDateTime ? new Date(complaint.incidentDateTime).toLocaleString() : '—')}</td></tr>
              <tr><td class="label">Department</td><td>${escape(complaint.department || 'General')}</td></tr>
              <tr><td class="label">Desired Action</td><td>${escape(complaint.desiredAction || '—')}</td></tr>
              <tr><td class="label">Category</td><td>${escape(complaint.category || 'complaint')}</td></tr>
              <tr><td class="label">Urgency</td><td>${escape(complaint.urgency || '—')}</td></tr>
              <tr><td class="label">Reported On</td><td>${escape(complaint.createdAt ? new Date(complaint.createdAt).toLocaleString() : '—')}</td></tr>
            </table>
          </div>

          <div class="section">
            <h3 style="margin-top:0">Details</h3>
            <div class="desc">${escape(complaint.details || 'No details provided')}</div>
          </div>

          ${complaint.photoDataUrl ? `<div class="section"><h3 style="margin-top:0">Attachment</h3><img src="${complaint.photoDataUrl}" alt="attachment"/></div>` :
            (complaint.photoPreviewUrl ? `<div class="section"><h3 style="margin-top:0">Attachment</h3><img src="${complaint.photoPreviewUrl}" alt="attachment"/></div>` :
            (complaint.photo ? `<div class="section"><h3 style="margin-top:0">Attachment</h3><img src="${getImageUrl(complaint.photo)}" alt="attachment"/></div>` : ''))}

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
      <div className="admin-view-complaint">
        <div className="container">
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h2>Error Loading Complaint</h2>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="admin-view-complaint">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h2>Complaint Not Found</h2>
            <p>The complaint you're looking for doesn't exist or has been removed.</p>
            <button className="btn btn-primary" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadge(status);

  return (
    <div className="admin-view-complaint">
      <div className="container">
        {/* Header */}
        <div className="header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            ← Back to List
          </button>
          <div className="header-actions">
            <button 
              className="pbtn" 
              onClick={exportToPDF}
              style={{ marginRight: 8 }}
            >
              📄 Export PDF
            </button>
            <button 
              className="danger" 
              onClick={() => setShowDeleteModal(true)}
            >
               Delete Complaint
            </button>
          </div>
        </div>

        {/* Title Section */}
        <div className="title-section">
          <h1 className="page-title">Complaint Details</h1>
          <div className="meta-info">
            <span className="badge" style={{ 
              background: statusBadge.bg, 
              color: statusBadge.color 
            }}>
              {statusBadge.label}
            </span>
            <span className="meta-date">
              📅 {complaint.createdAt ? new Date(complaint.createdAt).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="content-grid">
          {/* Left Column - Complaint Details */}
          <div className="main-column">
            {/* Complaint Information Card */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Complaint Information</h2>
                <div 
                  className="urgency-badge" 
                  style={{ background: getUrgencyColor(complaint.urgency) }}
                >
                  {complaint.urgency || 'Medium'} Priority
                </div>
              </div>
              
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Title</span>
                  <span className="info-value">{complaint.title || 'Untitled Complaint'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Reporter Name</span>
                  <span className="info-value">{complaint.name || '—'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">
                    {complaint.email ? (
                      <a href={`mailto:${complaint.email}`} className="email-link">
                        {complaint.email}
                      </a>
                    ) : '—'}
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label">Related To</span>
                  <span className="info-value">{complaint.relatedTo || '—'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Subject</span>
                  <span className="info-value">{complaint.subject || '—'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Incident</span>
                  <span className="info-value">{complaint.incidentDateTime ? new Date(complaint.incidentDateTime).toLocaleString() : '—'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Department</span>
                  <span className="info-value">{complaint.department || 'General'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Desired Action</span>
                  <span className="info-value">{complaint.desiredAction || '—'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Category</span>
                  <span className="info-value">{complaint.category || 'complaint'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Urgency Level</span>
                  <span className="info-value">
                    <span 
                      className="urgency-dot" 
                      style={{ background: getUrgencyColor(complaint.urgency) }}
                    ></span>
                    {complaint.urgency || 'Not specified'}
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label">Reported On</span>
                  <span className="info-value">
                    {complaint.createdAt ? new Date(complaint.createdAt).toLocaleString() : '—'}
                  </span>
                </div>
              </div>

              <div className="description-section">
                <h3 className="section-subtitle">Details</h3>
                <div className="description-content">
                  {complaint.details || complaint.description || 'No details provided'}
                </div>
              </div>

              {/* Attachment */}
              {(complaint.photo || complaint.photoDataUrl || complaint.photoPreviewUrl) && (
                <div className="attachment-section">
                  <h3 className="section-subtitle">Attachment</h3>
                  <div className="image-container">
                    <img 
                      src={
                        complaint.photoDataUrl ? complaint.photoDataUrl :
                        complaint.photoPreviewUrl ? complaint.photoPreviewUrl :
                        getImageUrl(complaint.photo)
                      } 
                      alt="Complaint attachment" 
                      className="bug-image"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Status Management */}
          <div className="sidebar-column">
            {/* Status Update Card */}
            <div className="card">
              <h3 className="card-title">Status Management</h3>
              
              <div className="form-group">
                <label className="form-label">Current Status</label>
                <select 
                  className="form-select" 
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority Level</label>
                <select 
                  className="form-select" 
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Internal Notes</label>
                <textarea 
                  className="form-textarea" 
                  rows="4"
                  placeholder="Add notes about this complaint..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                ></textarea>
              </div>

              <button 
                className="btnSv"
                onClick={handleStatusUpdate}
                disabled={updateLoading}
              >
                {updateLoading ? 'Saving...' : ' Save Changes'}
              </button>
              {updateError && (
                <div style={{ color: '#b91c1c', marginTop: 10 }}>{updateError}</div>
              )}
              {updateSuccess && (
                <div style={{ color: '#065f46', marginTop: 10 }}>{updateSuccess}</div>
              )}
              {updatePreview && (
                <div style={{ marginTop: 12, border: '1px solid #e5e7eb', padding: 10, borderRadius: 6, background: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>Update Preview</strong>
                    <button className="btn" onClick={() => setUpdatePreview(null)} style={{ padding: '2px 8px' }}>✕</button>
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
            <div >
              <h3 className="card-title">Quick Info</h3>
              <div className="stat-item">
                <span className="stat-label">Complaint ID</span>
                <span className="stat-v">#{complaint._id?.slice(-6) || 'N/A'}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Days Open</span>
                <span className="stat-v">
                  {complaint.createdAt ? 
                    Math.floor((Date.now() - new Date(complaint.createdAt)) / (1000 * 60 * 60 * 24)) 
                    : 'N/A'} days
                </span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Last Updated</span>
                <span className="stat-v">
                  {complaint.updatedAt ? new Date(complaint.updatedAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Confirm Deletion</h3>
                <button 
                  className="modal-close" 
                  onClick={() => setShowDeleteModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete this complaint? This action cannot be undone.</p>
                <div className="modal-info">
                  <strong>Complaint Title:</strong> {complaint.title || 'Untitled'}
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete Complaint'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminViewComplaint;
