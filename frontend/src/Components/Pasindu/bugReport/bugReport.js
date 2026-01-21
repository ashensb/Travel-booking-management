import React, { useState } from 'react';

import './bugReport.css';

function BugReport() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    title: '',
    description: '',
    steps: '',
    device: '',
    urgency: 'medium',
    category: 'bug',
    photo: null,
    photoPreviewUrl: '',
    photoDataUrl: ''
  });
  const [errors, setErrors] = useState({ name: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'name') {
      const sanitized = value.replace(/[^a-zA-Z .'-]/g, '');
      setFormData(prev => ({ ...prev, name: sanitized }));
      setErrors(prev => ({ ...prev, name: sanitized !== value ? 'Name can only contain letters and spaces.' : '' }));
      return;
    }
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitReport();
  };

  const [status, setStatus] = useState({ loading: false, success: null, error: null });

  const submitReport = async () => {
    setStatus({ loading: true, success: null, error: null });

    try {
      const form = new FormData();
      // Backend expects: name, email, rating, title, description, steps, device, urgency, category, photo
      form.append('name', formData.name || '');
      form.append('email', formData.email || '');
      form.append('title', formData.title || '');
      form.append('description', formData.description || '');
      form.append('steps', formData.steps || '');
      form.append('device', formData.device || '');
      form.append('urgency', formData.urgency || 'medium');
      form.append('category', formData.category || 'bug');
      if (formData.photo) {
        form.append('photo', formData.photo);
      }

      // DEBUG: log form keys
      for (const pair of form.entries()) {
        console.log('FormData:', pair[0], pair[1]);
      }

  const res = await fetch('http://localhost:5000/allbugs', {
        method: 'POST',
        body: form
      });

      if (!res.ok) {
        // Try to parse JSON, otherwise read text - use clone() so original body is not consumed
        let errBody = null;
        try {
          errBody = await res.clone().json();
        } catch (jsonErr) {
          try { errBody = await res.clone().text(); } catch(e){ errBody = String(e); }
        }
        console.error('Server error response:', res.status, errBody);
        throw new Error((errBody && (errBody.message || errBody)) || `Server returned ${res.status}`);
      }

      const data = await res.json();
      setStatus({ loading: false, success: 'Report submitted successfully.', error: null });
  // show friendly modal popup
  setShowThanks(true);
  setTimeout(() => setShowThanks(false), 4000);
      // reset form
      setFormData({ name: '', email: '', message: '', title: '', description: '', steps: '', device: '', urgency: 'medium', category: 'bug', photo: null, photoPreviewUrl: '', photoDataUrl: '' });
      setErrors({ name: '' });
      console.log('Submission response:', data);
    } catch (error) {
      console.error('Submit error', error);
      setStatus({ loading: false, success: null, error: error.message || 'Submission failed' });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) {
      setFormData(prev => ({ ...prev, photo: null, photoPreviewUrl: '', photoDataUrl: '' }));
      return;
    }
    // Client-side file size validation: 5MB limit (match server multer limit)
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setStatus({ loading: false, success: null, error: 'File is too large. Maximum size is 5MB.' });
      setFormData(prev => ({ ...prev, photo: null, photoPreviewUrl: '', photoDataUrl: '' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setFormData(prev => ({ ...prev, photo: file, photoPreviewUrl: dataUrl, photoDataUrl: dataUrl }));
    };
    reader.readAsDataURL(file);
  };

  const [showThanks, setShowThanks] = useState(false);

  

  return (
    <div className="bug-report-page">
      <div className="bug-report-container">
        <h1 className="bug-report-title">Bug Report</h1>
        
        <div className="bug-report-card">
          <form onSubmit={handleSubmit} className="bug-report-form">
            <div className="bug-report-grid">
              <div className="bug-report-group">
                <label className="bug-report-label">Name (optional)</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onKeyDown={(e) => { if (/\d/.test(e.key)) e.preventDefault(); }}
                  className="bug-report-input"
                  placeholder="Enter your name"
                />
                {errors.name && <p className="bug-report-hint" style={{ color: '#ef4444' }}>{errors.name}</p>}
              </div>

              <div className="bug-report-group">
                <label className="bug-report-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="bug-report-input"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="bug-report-group">
              <label className="bug-report-label">Bug Title / Issue Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="bug-report-input"
                placeholder="Short title e.g. 'Login button unresponsive'"
              />
            </div>

            <div className="bug-report-group">
              <label className="bug-report-label">Describe the Bug *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={5}
                className="bug-report-textarea"
                placeholder="What happened? What did you expect to happen?"
              />
            </div>

            <div className="bug-report-group">
              <label className="bug-report-label">Device / Browser Info</label>
              <input
                type="text"
                name="device"
                value={formData.device}
                onChange={handleChange}
                className="bug-report-input"
                placeholder="e.g. iPhone 13 / iOS 17 / Safari 17"
              />
            </div>

            <div className="bug-report-group">
              <label className="bug-report-label">Urgency Level</label>
              <select name="urgency" value={formData.urgency} onChange={handleChange} className="bug-report-input">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <p className="bug-report-hint">How urgent is the issue?</p>
            </div>

            <div className="bug-report-group">
              <label className="bug-report-label">Screenshot (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="bug-report-input"
              />
              {formData.photoPreviewUrl && (
                <div className="bug-report-preview">
                  <img src={formData.photoPreviewUrl} alt="Selected preview" className="bug-report-preview-image" />
                </div>
              )}
            </div>

            <div className="bug-report-actions">
              <button type="submit" className="submitbb" disabled={status.loading}>{status.loading ? 'Submitting...' : 'Submit'}</button>
              <button type="button" className="bug-report-btn" onClick={() => setFormData({ name: '', email: '', message: '', title: '', description: '', device: '', urgency: 'medium', category: 'bug', photo: null, photoPreviewUrl: '', photoDataUrl: '' })}>Clear</button>
            </div>
            {status.success && <p className="bug-report-hint" style={{ color: '#16a34a' }}>{status.success}</p>}
            {status.error && <p className="bug-report-hint" style={{ color: '#ef4444' }}>{status.error}</p>}
          </form>
        </div>
      </div>
      {showThanks && (
        <div className="bug-report-thanks-modal" role="dialog" aria-modal="true">
          <div className="bug-report-thanks-card">
            <h3>Thank you!</h3>
            <p>Your bug report has been received. Our team will look into it soon.</p>
            <button className="bug-report-btn" onClick={() => setShowThanks(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default BugReport;


