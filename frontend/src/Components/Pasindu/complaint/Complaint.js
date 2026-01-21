import React, { useState } from 'react';
import './complaint.css';

function Complaint() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    details: '',
    incidentDateTime: '',
    department: 'General',
    desiredAction: '',
    category: 'complaint',
    photo: null,
    photoPreviewUrl: '',
    photoDataUrl: ''
  });
  const [errors, setErrors] = useState({ name: '', incidentDateTime: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'name') {
      const sanitized = value.replace(/[^a-zA-Z .'-]/g, '');
      setFormData(prev => ({ ...prev, name: sanitized }));
      setErrors(prev => ({ ...prev, name: sanitized !== value ? 'Name can only contain letters and spaces.' : '' }));
      return;
    }
    if (name === 'incidentDateTime') {
      // Validate incidentDateTime: only allow up to now and not older than MAX_DAYS
      const MAX_DAYS = 30; // allow last 30 days
      const selected = value ? new Date(value) : null;
      const now = new Date();
      const min = new Date();
      min.setDate(min.getDate() - MAX_DAYS);

      let msg = '';
      if (selected) {
        if (selected > now) {
          msg = 'Date/time cannot be in the future.';
        } else if (selected < min) {
          msg = `Please choose a date within the last ${MAX_DAYS} days.`;
        }
      }
      setErrors(prev => ({ ...prev, incidentDateTime: msg }));
      setFormData(prev => ({ ...prev, [name]: value }));
      return;
    }
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value
    }));
  };

  const [status, setStatus] = useState({ loading: false, success: null, error: null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: null, error: null });
    // final validation for incidentDateTime
    if (errors.incidentDateTime) {
      setStatus({ loading: false, success: null, error: 'Please fix validation errors before submitting.' });
      return;
    }
    try {
      const form = new FormData();
      form.append('name', formData.name || '');
      form.append('email', formData.email || '');
      form.append('subject', formData.subject || '');
      form.append('details', formData.details || '');
      form.append('incidentDateTime', formData.incidentDateTime || '');
      form.append('department', formData.department || 'General');
      form.append('desiredAction', formData.desiredAction || '');
      form.append('category', formData.category || 'complaint');
      if (formData.photo) {
        form.append('photo', formData.photo);
      }

      const res = await fetch('http://localhost:5000/allcomplaints', {
        method: 'POST',
        body: form
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Server returned ${res.status}`);
      }

      const data = await res.json();
  setStatus({ loading: false, success: 'Complaint submitted successfully.', error: null });
  setShowThanks(true);
  setTimeout(() => setShowThanks(false), 4000);
  setFormData({ name: '', email: '', subject: '', details: '', incidentDateTime: '', department: 'General', desiredAction: '', category: 'complaint', photo: null, photoPreviewUrl: '', photoDataUrl: '' });
  setErrors({ name: '', incidentDateTime: '' });
      console.log('Submission response:', data);
    } catch (error) {
      setStatus({ loading: false, success: null, error: error.message || 'Submission failed' });
      console.error('Submit error', error);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) {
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
    <div className="complaint-page">
      <div className="complaint-container">
        <h1 className="complaint-title">Complaint Form</h1>
        <div className="complaint-card">
          <form onSubmit={handleSubmit} className="complaint-form">
            <div className="complaint-grid">
              <div className="complaint-group">
                <label className="complaint-label">Name (optional)</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onKeyDown={(e) => { if (/\d/.test(e.key)) e.preventDefault(); }}
                  className="complaint-input"
                  placeholder="Enter your name"
                />
                {errors.name && <p className="complaint-hint" style={{ color: '#ef4444' }}>{errors.name}</p>}
              </div>

              <div className="complaint-group">
                <label className="complaint-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="complaint-input"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="complaint-group">
              <label className="complaint-label">Complaint Subject *</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="complaint-input"
                placeholder="Short subject e.g. 'Overcharged on invoice'"
              />
            </div>

            <div className="complaint-group">
              <label className="complaint-label">Details of the Complaint *</label>
              <textarea
                name="details"
                value={formData.details}
                onChange={handleChange}
                required
                rows={5}
                className="complaint-textarea"
                placeholder="Provide all relevant details"
              />
            </div>

            <div className="complaint-group">
              <label className="complaint-label">Date / Time of Incident</label>
              {
                (() => {
                  const MAX_DAYS = 30;
                  const pad = (n) => String(n).padStart(2, '0');
                  const toLocalInput = (d) => {
                    if (!d) return '';
                    const tzOffset = d.getTimezoneOffset();
                    const local = new Date(d.getTime() - tzOffset * 60000);
                    return local.toISOString().slice(0,16);
                  };
                  const now = new Date();
                  const min = new Date(); min.setDate(min.getDate() - MAX_DAYS);
                  const maxAttr = toLocalInput(now);
                  const minAttr = toLocalInput(min);
                  return (
                    <input
                      type="datetime-local"
                      name="incidentDateTime"
                      value={formData.incidentDateTime}
                      onChange={handleChange}
                      className="complaint-input"
                      min={minAttr}
                      max={maxAttr}
                    />
                  );
                })()
              }
              {errors.incidentDateTime && <p className="complaint-hint" style={{ color: '#ef4444' }}>{errors.incidentDateTime}</p>}
            </div>

            <div className="complaint-group">
              <label className="complaint-label">Related Department / Person</label>
              <select name="department" value={formData.department} onChange={handleChange} className="complaint-input">
                <option value="General">General</option>
                <option value="Billing">Billing</option>
                <option value="Support">Support</option>
                <option value="Sales">Sales</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="complaint-group">
              <label className="complaint-label">Desired Action / Response</label>
              <textarea
                name="desiredAction"
                value={formData.desiredAction}
                onChange={handleChange}
                rows={4}
                className="complaint-textarea"
                placeholder="What resolution are you seeking?"
              />
            </div>

            <div className="complaint-group">
              <label className="complaint-label">Attachment (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="complaint-input"
              />
              {formData.photoPreviewUrl && (
                <div className="complaint-preview">
                  <img src={formData.photoPreviewUrl} alt="Selected preview" className="complaint-preview-image" />
                </div>
              )}
            </div>

            <div className="complaint-actions">
              <button type="submit" className="submitcl">Submit</button>
              <button type="button" className="complaint-btn" onClick={() => setFormData({ name: '', subject: '', details: '', incidentDateTime: '', department: 'General', desiredAction: '', category: 'complaint', photo: null, photoPreviewUrl: '', photoDataUrl: '' })}>Clear</button>
            </div>
          </form>
        </div>
      </div>
      {showThanks && (
        <div className="complaint-thanks-modal" role="dialog" aria-modal="true">
          <div className="complaint-thanks-card">
            <h3>We're sorry for your inconvenience.</h3>
            <p>Your complaint has been submitted and will be reviewed promptly.</p>
            <button className="complaint-btn" onClick={() => setShowThanks(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Complaint;


