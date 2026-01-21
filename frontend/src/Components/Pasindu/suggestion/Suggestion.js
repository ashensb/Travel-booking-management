import React, { useState } from 'react';
import './suggestion.css';

function Suggestion() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    title: '',
    idea: '',
    whyUseful: '',
    suggestionCategory: 'Design',
    category: 'suggestion',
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

  const [status, setStatus] = useState({ loading: false, success: null, error: null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: null, error: null });
    try {
      const form = new FormData();
      form.append('name', formData.name || '');
      form.append('email', formData.email || '');
      form.append('title', formData.title || '');
      form.append('idea', formData.idea || '');
      form.append('whyUseful', formData.whyUseful || '');
      form.append('suggestionCategory', formData.suggestionCategory || 'Design');
      form.append('category', formData.category || 'suggestion');
      if (formData.photo) {
        form.append('photo', formData.photo);
      }

      const res = await fetch('http://localhost:5000/allsuggestions', {
        method: 'POST',
        body: form
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Server returned ${res.status}`);
      }

      const data = await res.json();
  setStatus({ loading: false, success: 'Suggestion submitted successfully.', error: null });
  setShowThanks(true);
  setTimeout(() => setShowThanks(false), 4000);
      setFormData({ name: '', email: '', rating: 5, message: '', title: '', idea: '', whyUseful: '', suggestionCategory: 'Design', category: 'suggestion', photo: null, photoPreviewUrl: '', photoDataUrl: '' });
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
    <div className="suggestion-page">
      <div className="suggestion-container">
        <h1 className="suggestion-title">Suggestion Form</h1>
        <div className="suggestion-card">
          <form onSubmit={handleSubmit} className="suggestion-form">
            <div className="suggestion-grid">
              <div className="suggestion-group">
                <label className="suggestion-label">Name (optional)</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onKeyDown={(e) => { if (/\d/.test(e.key)) e.preventDefault(); }}
                  className="suggestion-input"
                  placeholder="Enter your name"
                />
                {errors.name && <p className="suggestion-hint" style={{ color: '#ef4444' }}>{errors.name}</p>}
              </div>

              <div className="suggestion-group">
                <label className="suggestion-label">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="suggestion-input"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="suggestion-group">
              <label className="suggestion-label">Suggestion Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="suggestion-input"
                placeholder="Short title e.g. 'Add dark mode toggle'"
              />
            </div>

            <div className="suggestion-group">
              <label className="suggestion-label">Your Suggestion / Idea *</label>
              <textarea
                name="idea"
                value={formData.idea}
                onChange={handleChange}
                required
                rows={5}
                className="suggestion-textarea"
                placeholder="Describe your idea in detail"
              />
            </div>

            <div className="suggestion-group">
              <label className="suggestion-label">Why It's Useful (optional)</label>
              <textarea
                name="whyUseful"
                value={formData.whyUseful}
                onChange={handleChange}
                rows={4}
                className="suggestion-textarea"
                placeholder="Explain the benefit or impact"
              />
            </div>

            <div className="suggestion-group">
              <label className="suggestion-label">Category</label>
              <select name="suggestionCategory" value={formData.suggestionCategory} onChange={handleChange} className="suggestion-input">
                <option value="Design">Design</option>
                <option value="Function">Function</option>
                <option value="Feature">Feature</option>
                <option value="Performance">Performance</option>
              </select>
            </div>

            <div className="suggestion-group">
              <label className="suggestion-label">Attachment (optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="suggestion-input"
              />
              {formData.photoPreviewUrl && (
                <div className="suggestion-preview">
                  <img src={formData.photoPreviewUrl} alt="Selected preview" className="suggestion-preview-image" />
                </div>
              )}
            </div>

            <div className="suggestion-actions">
              <button type="submit" className="submitss">Submit</button>
              <button type="button" className="suggestion-btn" onClick={() => setFormData({ name: '', email: '', title: '', idea: '', whyUseful: '', suggestionCategory: 'Design', category: 'suggestion', photo: null, photoPreviewUrl: '', photoDataUrl: '' })}>Clear</button>
            </div>
          </form>
        </div>
      </div>
      {showThanks && (
        <div className="suggestion-thanks-modal" role="dialog" aria-modal="true">
          <div className="suggestion-thanks-card">
            <h3>Thanks for your suggestion!</h3>
            <p>We really value your ideas to improve our system.</p>
            <button className="suggestion-btn" onClick={() => setShowThanks(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Suggestion;


