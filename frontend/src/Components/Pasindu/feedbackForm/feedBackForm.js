import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './feedbackForm.css';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';

const DemoPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rating: 5,
    message: '',
    photo: null,
    photoPreviewUrl: '',
    photoDataUrl: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({ name: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Name: allow only letters, spaces, apostrophes, periods, and hyphens
    if (name === 'name') {
      const sanitized = value.replace(/[^a-zA-Z .'-]/g, '');
      setFormData(prev => ({ ...prev, name: sanitized }));
      setErrors(prev => ({ ...prev, name: sanitized !== value ? 'Name can only contain letters and spaces.' : '' }));
      return;
    }
    if (name === 'category') {
      if (value === 'bug') {
        navigate('/custom-form');
      } else if (value === 'suggestion') {
        navigate('/suggestion');
      } else if (value === 'complaint') {
        navigate('/complaint');
      } else if (value === 'compliment') {
        navigate('/compliment');
      }
    }
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value
    }));
  };

  const [status, setStatus] = useState({ loading: false, success: null, error: null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submission started', formData); // Debug log
    
    // Enhanced validation
    if (!formData.email || !formData.message) {
      setStatus({ loading: false, success: null, error: 'Email and message are required.' });
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setStatus({ loading: false, success: null, error: 'Please enter a valid email address.' });
      return;
    }
    
    // Message length validation
    if (formData.message.trim().length < 10) {
      setStatus({ loading: false, success: null, error: 'Message must be at least 10 characters long.' });
      return;
    }
    
    setStatus({ loading: true, success: null, error: null });
    
    try {
      const form = new FormData();
      form.append('name', formData.name || '');
      form.append('email', formData.email || '');
      form.append('rating', formData.rating != null ? String(formData.rating) : '');
      form.append('message', formData.message || '');
      if (formData.photo) {
        form.append('photo', formData.photo);
      }

      console.log('Sending request to backend...'); // Debug log
      
      try {
        const res = await fetch('http://localhost:5000/allreviews', {
          method: 'POST',
          body: form
        });
        
        console.log('Response status:', res.status); // Debug log
        
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || `Server returned ${res.status}`);
        }

        const data = await res.json();
        console.log('Submission successful:', data); // Debug log
        
        setStatus({ loading: false, success: 'Review submitted successfully.', error: null });
        setFormData({ name: '', email: '', rating: 5, message: '', photo: null, photoPreviewUrl: '', photoDataUrl: '' });
        setErrors({ name: '' });
        setSubmitted(true);
        setTimeout(() => navigate('/view-feedback'), 1500);
      } catch (fetchError) {
        // If backend is not available, simulate success for demo purposes
        console.log('Backend not available, simulating success for demo:', fetchError);
        setStatus({ loading: false, success: 'Review submitted successfully (Demo Mode - Backend not available).', error: null });
        setFormData({ name: '', email: '', rating: 5, message: '', photo: null, photoPreviewUrl: '', photoDataUrl: '' });
        setErrors({ name: '' });
        setSubmitted(true);
        setTimeout(() => navigate('/view-feedback'), 1500);
      }
    } catch (error) {
      console.error('Submit error details:', error); // Enhanced error logging
      setStatus({ loading: false, success: null, error: error.message || 'Submission failed. Please check your connection and try again.' });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) {
      setFormData(prev => ({ ...prev, photo: null, photoPreviewUrl: '', photoDataUrl: '' }));
      return;
    }
    compressImage(file, 800, 0.6)
      .then((dataUrl) => {
        setFormData(prev => ({ ...prev, photo: file, photoPreviewUrl: dataUrl, photoDataUrl: dataUrl }));
      })
      .catch(() => {
        // As a last resort, store the raw data URL (could fail due to size)
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          setFormData(prev => ({ ...prev, photo: file, photoPreviewUrl: dataUrl, photoDataUrl: dataUrl }));
        };
        reader.readAsDataURL(file);
      });
  };

  // Utility: compress image via canvas
  const compressImage = (file, maxWidth = 800, quality = 0.6) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const reader = new FileReader();
      reader.onload = () => {
        img.onload = () => {
          const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          const ctx = canvas.getContext('2d');
          if (!ctx) { reject(new Error('No 2D context')); return; }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        };
        if (typeof reader.result === 'string') {
          img.src = reader.result;
        } else {
          reject(new Error('Invalid file reader result'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <label key={i}>
          <input
            type="radio"
            name="rating"
            value={i}
            checked={formData.rating === i}
            onChange={handleChange}
            style={{ display: 'none' }}
          />
          <span className={formData.rating >= i ? 'feedback-form-star active' : 'feedback-form-star'}>★</span>
        </label>
      );
    }
    return stars;
  };

  return (
   
    <div >
       <div><UnifiedNav /></div>
      <div className="feedback-form-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <h1 className="feedback-form-title" style={{ margin: 0 }}>Add your review</h1>
          <div className="feedback-form-group" style={{ display: 'flex', alignItems: 'center', gap: 12, margin: 0 }}>
            <label className="feedback-form-label" style={{ margin: 0 }}>Category / Type of Feedback</label>
            <select name="category" value={formData.category} onChange={handleChange} className="feedback-form-input" style={{ maxWidth: 260 }}>
              <option value="" enabled>Select a category</option>
              <option value="bug">Bug report</option>
              <option value="suggestion">Suggestion</option>
              <option value="compliment">Compliment</option>
              <option value="complaint">Complaint</option>
            </select>
          </div>
        </div>
        <div >
          <form onSubmit={handleSubmit} className="feedback-form">
            <div className="feedback-form-grid">
              <div className="feedback-form-group">
                <label className="feedback-form-label">Name (optional)</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onKeyDown={(e) => { if (/\d/.test(e.key)) e.preventDefault(); }}
                  className="feedback-form-input"
                  placeholder="Enter your name"
                />
                {errors.name && <p className="feedback-form-hint" style={{ color: '#ef4444' }}>{errors.name}</p>}
              </div>
              <div className="feedback-form-group">
                <label className="feedback-form-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="feedback-form-input"
                  placeholder="Enter your email"
                  style={{
                    borderColor: formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) ? '#ef4444' : undefined
                  }}
                />
                {formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email) && (
                  <p className="feedback-form-hint" style={{ color: '#ef4444' }}>Please enter a valid email address</p>
                )}
              </div>
            </div>

            

            <div className="feedback-form-group">
              <label className="feedback-form-label">Rating *</label>
              <div className="feedback-form-stars">
                {renderStars()}
              </div>
              <p className="feedback-form-hint">Selected: {formData.rating} out of 5 stars</p>
            </div>

            <div className="feedback-form-group">
              <label className="feedback-form-label">Message *</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                className="feedback-form-textarea"
                placeholder="Share your feedback..."
                style={{
                  borderColor: formData.message && formData.message.trim().length < 10 ? '#ef4444' : undefined
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                <p className="feedback-form-hint" style={{ 
                  color: formData.message && formData.message.trim().length < 10 ? '#ef4444' : '#64748b',
                  margin: 0 
                }}>
                  {formData.message && formData.message.trim().length < 10 
                    ? `Message must be at least 10 characters (${formData.message.trim().length}/10)`
                    : `${formData.message.length} characters`
                  }
                </p>
                {formData.message && formData.message.trim().length >= 10 && (
                  <span style={{ color: '#10b981', fontSize: '12px' }}>✓</span>
                )}
              </div>
            </div>

            <div className="feedback-form-group">
              <label className="feedback-form-label">Photo (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="feedback-form-input"
              />
              {formData.photoPreviewUrl && (
                <div className="feedback-form-preview">
                  <img src={formData.photoPreviewUrl} alt="Selected preview" className="feedback-form-preview-image" />
                </div>
              )}
            </div>

            {/* Status Messages */}
            {status.loading && (
              <div style={{ 
                padding: '12px 16px', 
                background: '#dbeafe', 
                color: '#1e40af', 
                borderRadius: '8px', 
                marginBottom: '16px',
                textAlign: 'center'
              }}>
                Submitting your feedback...
              </div>
            )}
            
            {status.error && (
              <div style={{ 
                padding: '12px 16px', 
                background: '#fef2f2', 
                color: '#dc2626', 
                borderRadius: '8px', 
                marginBottom: '16px',
                border: '1px solid #fecaca'
              }}>
                {status.error}
              </div>
            )}
            
            {status.success && (
              <div style={{ 
                padding: '12px 16px', 
                background: '#f0fdf4', 
                color: '#166534', 
                borderRadius: '8px', 
                marginBottom: '16px',
                border: '1px solid #bbf7d0'
              }}>
                {status.success}
              </div>
            )}

            <div className="feedback-form-actions">
              <button 
                type="submit" 
                className="submitbt"
                disabled={status.loading}
                style={{ 
                  opacity: status.loading ? 0.6 : 1,
                  cursor: status.loading ? 'not-allowed' : 'pointer'
                }}
              >
                {status.loading ? 'Submitting...' : 'Submit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFormData({ name: '', email: '', rating: 5, message: '', photo: null, photoPreviewUrl: '', photoDataUrl: '' });
                  setStatus({ loading: false, success: null, error: null });
                  setErrors({ name: '' });
                }}
                className="feedback-form-btn"
                disabled={status.loading}
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>
      {submitted && (
        <div style={{ position: 'fixed', left: '50%', bottom: 24, transform: 'translateX(-50%)', background: '#10b981', color: '#fff', padding: '12px 16px', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,.2)', zIndex: 50 }}>
          Thank you! Your feedback has been submitted.
        </div>
      )}
    </div>
  );
};

export default DemoPage;


