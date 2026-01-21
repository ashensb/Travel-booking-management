import React, { useState } from 'react';
import './compliment.css';

function Compliment() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    complimentTarget: '',
    consentPublic: false,
    category: 'compliment',
    photo: null,
    photoPreviewUrl: '',
    photoDataUrl: ''
  });
  const [errors, setErrors] = useState({ name: '' });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'name') {
      const sanitized = value.replace(/[^a-zA-Z .'-]/g, '');
      setFormData(prev => ({ ...prev, name: sanitized }));
      setErrors(prev => ({ ...prev, name: sanitized !== value ? 'Name can only contain letters and spaces.' : '' }));
      return;
    }
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'rating' ? parseInt(value) : value)
    }));
  };

  const [status, setStatus] = useState({ loading: false, success: null, error: null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: null, error: null });
    try {
      const form = new FormData();
      form.append('name', formData.name || '');
      form.append('email', formData.email || '');
      form.append('message', formData.message || '');
      form.append('complimentTarget', formData.complimentTarget || '');
      form.append('consentPublic', formData.consentPublic ? 'true' : 'false');
      form.append('category', formData.category || 'compliment');
      if (formData.photo) {
        form.append('photo', formData.photo);
      }

      const res = await fetch('http://localhost:5000/allcompliments', {
        method: 'POST',
        body: form
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Server returned ${res.status}`);
      }

      const data = await res.json();
  setStatus({ loading: false, success: 'Compliment submitted successfully.', error: null });
  setShowThanks(true);
  setTimeout(() => setShowThanks(false), 4000);
      setFormData({ name: '', email: '', message: '', complimentTarget: '', consentPublic: false, category: 'compliment', photo: null, photoPreviewUrl: '', photoDataUrl: '' });
      setErrors({ name: '' });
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
    <div className="compliment-page">
      <div className="compliment-container">
        <h1 className="compliment-title">Compliment Form</h1>
        <div className="compliment-card">
          <form onSubmit={handleSubmit} className="compliment-form">
            <div className="compliment-grid">
              <div className="compliment-group">
                <label className="compliment-label">Name (optional)</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onKeyDown={(e) => { if (/\d/.test(e.key)) e.preventDefault(); }}
                  className="compliment-input"
                  placeholder="Enter your name"
                />
                {errors.name && <p className="compliment-hint" style={{ color: '#ef4444' }}>{errors.name}</p>}
              </div>

              <div className="compliment-group">
                <label className="compliment-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="compliment-input"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="compliment-group">
              <label className="compliment-label">Who or What You're Complimenting *</label>
              <input
                type="text"
                name="complimentTarget"
                value={formData.complimentTarget}
                onChange={handleChange}
                required
                className="compliment-input"
                placeholder="Person, team, product, service, etc."
              />
            </div>

            <div className="compliment-group">
              <label className="compliment-label">Your Message / Compliment *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                className="compliment-textarea"
                placeholder="Share your compliment..."
              />
            </div>

            <div className="compliment-group">
              <label className="compliment-label">Attachment (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="compliment-input"
              />
              {formData.photoPreviewUrl && (
                <div className="compliment-preview">
                  <img src={formData.photoPreviewUrl} alt="Selected preview" className="compliment-preview-image" />
                </div>
              )}
            </div>

            <div className="compliment-group compliment-checkbox">
              <input
                id="consentPublic"
                type="checkbox"
                name="consentPublic"
                checked={formData.consentPublic}
                onChange={handleChange}
              />
              <label htmlFor="consentPublic" className="compliment-label">
                I consent to display this compliment publicly
              </label>
            </div>

            <div className="compliment-actions">
              <button type="submit" className="submitcc">Submit</button>
              <button type="button" className="compliment-btn" onClick={() => setFormData({ name: '', email: '', message: '', complimentTarget: '', consentPublic: false, category: 'compliment', photo: null, photoPreviewUrl: '', photoDataUrl: '' })}>Clear</button>
            </div>
          </form>
        </div>
      </div>
      {showThanks && (
        <div className="compliment-thanks-modal" role="dialog" aria-modal="true">
          <div className="compliment-thanks-card">
            <h3>That's wonderful to hear!</h3>
            <p>Thank you for your kind words and encouragement.</p>
            <button className="compliment-btn" onClick={() => setShowThanks(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Compliment;


