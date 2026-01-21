import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import './viewFeedback.css';

const ViewFeedback = () => {
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(-1);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    rating: 5,
    feedback: '',
    photoFile: null,
    photoPreviewUrl: ''
  });

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:5000/allreviews');
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      const list = Array.isArray(data.allReviews) ? data.allReviews : [];
      setFeedbacks(list.reverse());
    } catch (e) {
      setError('Unable to load feedback from server.');
      try {
        const stored = JSON.parse(window.localStorage.getItem('feedbacks') || '[]');
        setFeedbacks(stored.reverse());
      } catch {}
    } finally {
      setLoading(false);
    }
  };

  const showToast = useCallback((message) => {
    setToastMessage(message);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  }, []);

  const confirmDelete = useCallback((index) => {
    setDeleteIndex(index);
    setShowDeleteModal(true);
  }, []);

  const handleDelete = async () => {
    const index = deleteIndex;
    const item = feedbacks[index];
    
    if (item && item._id) {
      // Decide which backend collection to call: allreviews vs users
      const isAllReview = Object.prototype.hasOwnProperty.call(item, 'message') || true;
      // If your app saves reviews in the `allreviews` collection use that endpoint.
      const endpointBase = isAllReview ? 'allreviews' : 'users';
      try {
        const res = await fetch(`http://localhost:5000/${endpointBase}/${item._id}`, {
          method: 'DELETE'
        });
        if (!res.ok) throw new Error('Delete failed');
        setFeedbacks(prev => prev.filter((_, i) => i !== index));
        showToast('Feedback deleted successfully');
      } catch (e) {
        showToast('Failed to delete from server');
      }
    } else {
      const original = JSON.parse(window.localStorage.getItem('feedbacks') || '[]');
      const actualIndex = original.length - 1 - index;
      const updated = original.filter((_, i) => i !== actualIndex);
      window.localStorage.setItem('feedbacks', JSON.stringify(updated));
      setFeedbacks(prev => prev.filter((_, i) => i !== index));
      showToast('Feedback deleted successfully');
    }
    
    setShowDeleteModal(false);
    setDeleteIndex(-1);
  };

  const isDisplayableImage = useCallback((src) => {
    return !!src && (src.startsWith('data:image') || src.startsWith('http') || src.startsWith('blob:'));
  }, []);

  const getImageUrl = useCallback((src) => {
    if (!src) return '';
    if (src.startsWith('http') || src.startsWith('data:image') || src.startsWith('blob:')) return src;
    if (src.startsWith('uploads/')) return `http://localhost:5000/${src}`;
    return `http://localhost:5000/uploads/${src}`;
  }, []);

  const startEdit = useCallback((fb) => {
    if (!fb) return;
    // find original index (optional) but we store id for stable editing
    const id = fb._id || null;
    setEditingId(id);
    setEditForm({
      name: fb.name || '',
      email: fb.email || '',
      rating: fb.rating || 5,
      feedback: fb.message || fb.feedback || '',
      photoFile: null,
      photoPreviewUrl: getImageUrl(fb.photo)
    });
  }, [getImageUrl]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditForm({
      name: '',
      email: '',
      rating: 5,
      feedback: '',
      photoFile: null,
      photoPreviewUrl: ''
    });
  }, []);

  const onEditChange = useCallback((e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value
    }));
  }, []);

  const onEditFile = useCallback((e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) {
      setEditForm(prev => ({ ...prev, photoFile: null, photoPreviewUrl: '' }));
      return;
    }
    const url = URL.createObjectURL(file);
    setEditForm(prev => ({ ...prev, photoFile: file, photoPreviewUrl: url }));
  }, []);

  const saveEdit = async () => {
    const item = editingId ? feedbacks.find(f => f && f._id && String(f._id) === String(editingId)) : null;
    if (!item) return;

    if (item._id) {
      try {
        const form = new FormData();
        form.append('name', editForm.name);
        form.append('email', editForm.email);
        form.append('rating', String(editForm.rating));
  form.append('message', editForm.feedback);
        if (editForm.photoFile) form.append('photo', editForm.photoFile);

          const res = await fetch(`http://localhost:5000/allreviews/${item._id}`, {
          method: 'PUT',
          body: form
        });
        if (!res.ok) throw new Error('Update failed');

        const updated = {
          ...item,
          name: editForm.name,
          email: editForm.email,
          rating: editForm.rating,
          message: editForm.feedback
        };
        setFeedbacks(prev => prev.map((f) => (f && f._id && String(f._id) === String(item._id)) ? updated : f));
        cancelEdit();
        showToast('Feedback updated successfully');
      } catch (e) {
        showToast('Failed to update on server');
      }
    } else {
      try {
        const original = JSON.parse(window.localStorage.getItem('feedbacks') || '[]');
        // attempt to update by matching id (if present) otherwise fallback to last index logic
        let updatedLocal = false;
        if (item._id) {
          const idx = original.findIndex(o => o && o._id && String(o._id) === String(item._id));
          if (idx >= 0) {
            const existing = original[idx];
            existing.name = editForm.name;
            existing.email = editForm.email;
            existing.rating = editForm.rating;
            existing.message = editForm.feedback;
            if (editForm.photoPreviewUrl) existing.photo = editForm.photoPreviewUrl;
            original[idx] = existing;
            updatedLocal = true;
          }
        }
        if (!updatedLocal) {
          const actualIndex = original.length - 1 - 0; // fallback: assume last
          const existing = original[actualIndex];
          if (existing) {
            existing.name = editForm.name;
            existing.email = editForm.email;
            existing.rating = editForm.rating;
            existing.message = editForm.feedback;
            if (editForm.photoPreviewUrl) existing.photo = editForm.photoPreviewUrl;
            original[actualIndex] = existing;
            updatedLocal = true;
          }
        }
        if (updatedLocal) {
          window.localStorage.setItem('feedbacks', JSON.stringify(original));
          setFeedbacks(prev => prev.map((f) => (f && f._id && item._id && String(f._id) === String(item._id)) ? { ...f, ...original.find(o => o && o._id && String(o._id) === String(item._id)) } : f));
          cancelEdit();
          showToast('Feedback updated successfully');
        }
      } catch (e) {
        showToast('Failed to update locally');
      }
    }
  };

  const handleClearAll = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all feedback? This action cannot be undone.')) {
      window.localStorage.removeItem('feedbacks');
      setFeedbacks([]);
      showToast('All feedback cleared');
    }
  }, [showToast]);

  const renderStars = useCallback((rating) => {
    return (
      <div className="stars">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg
            key={i}
            className={`star-icon ${i < rating ? 'filled' : ''}`}
            viewBox="0 0 24 24"
            fill={i < rating ? 'currentColor' : 'none'}
            stroke="currentColor"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        ))}
        <span className="rating-text">{rating}/5</span>
      </div>
    );
  }, []);

  // Filter and sort feedbacks
  const filteredAndSortedFeedbacks = useMemo(() => {
    let result = [...feedbacks];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(fb => 
        (fb.name || '').toLowerCase().includes(query) ||
        (fb.email || '').toLowerCase().includes(query) ||
        (fb.message || '').toLowerCase().includes(query)
      );
    }

    // Apply rating filter
    if (filterRating !== 'all') {
      const rating = parseInt(filterRating);
      result = result.filter(fb => fb.rating === rating);
    }

    // Apply sorting
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
          const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
          return dateB - dateA;
        });
        break;
      case 'oldest':
        result.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
          const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
          return dateA - dateB;
        });
        break;
      case 'highest':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'lowest':
        result.sort((a, b) => (a.rating || 0) - (b.rating || 0));
        break;
      default:
        break;
    }

    return result;
  }, [feedbacks, searchQuery, filterRating, sortBy]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = feedbacks.length;
    const avgRating = total > 0 
      ? (feedbacks.reduce((sum, fb) => sum + (fb.rating || 0), 0) / total).toFixed(1)
      : 0;
    const ratingCounts = [0, 0, 0, 0, 0];
    feedbacks.forEach(fb => {
      if (fb.rating >= 1 && fb.rating <= 5) {
        ratingCounts[fb.rating - 1]++;
      }
    });
    return { total, avgRating, ratingCounts };
  }, [feedbacks]);

  return (
    <div className="feedback-page">
      <div className="feedback-container">
        {/* Header Section */}
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title">Customer Feedback</h1>
            <p className="page-subtitle">Manage and review all customer feedback</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary back-home-btn" onClick={() => navigate('/') }>
              ← Back to Home
            </button>
            {feedbacks.length > 0 && (
              <button className="btn btn-outline" onClick={handleClearAll}>
                Clear All
              </button>
            )}
          </div>
        </div>

        


        {/* Filters Section */}
        {!loading && feedbacks.length > 0 && (
          <div className="filters-section">
            <div className="search-box">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Search by name, email, or message..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery('')}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <svg className="filter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                Rating
              </label>
              <select
                className="filter-select"
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
              >
                <option value="all">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">
                <svg className="filter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
                Sort By
              </label>
              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Rating</option>
                <option value="lowest">Lowest Rating</option>
              </select>
            </div>
          </div>
        )}

        {/* Results Count */}
        {!loading && feedbacks.length > 0 && (
          <div className="results-info">
            <p className="results-text">
              Showing <strong>{filteredAndSortedFeedbacks.length}</strong> of <strong>{feedbacks.length}</strong> feedback
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
          </div>
        )}

        {/* Content Section */}
        {loading ? (
          <div className="state-container">
            <div className="loader"></div>
            <p className="state-text">Loading feedback...</p>
          </div>
        ) : error ? (
          <div className="state-container">
            <svg className="state-icon error" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p className="state-text">{error}</p>
            <button className="btn btn-primary" onClick={loadFeedbacks} style={{ marginTop: '1rem' }}>
              Try Again
            </button>
          </div>
        ) : feedbacks.length === 0 ? (
          <div className="state-container">
            <svg className="state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 3v6m0 0l3-3m-3 3L9 6" />
            </svg>
            <p className="state-text">No feedback yet</p>
            <p className="state-subtext">Submit one on the Feedback page to get started</p>
          </div>
        ) : filteredAndSortedFeedbacks.length === 0 ? (
          <div className="state-container">
            <svg className="state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <p className="state-text">No results found</p>
            <p className="state-subtext">Try adjusting your search or filters</p>
            <button 
              className="btn btn-outline" 
              onClick={() => { setSearchQuery(''); setFilterRating('all'); }}
              style={{ marginTop: '1rem' }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="feedback-grid">
            {filteredAndSortedFeedbacks.map((fb, idx) => {
              // Find the original index by _id when possible (fallback to reference equality)
              const originalIdx = feedbacks.findIndex(f => (f && f._id && fb && fb._id && String(f._id) === String(fb._id)) || f === fb);
              const cardKey = (fb && fb._id) ? fb._id : originalIdx >= 0 ? originalIdx : idx;
              const isEditing = (editingId && fb && fb._id) ? String(editingId) === String(fb._id) : false;
              return (
                <div key={cardKey} className={`feedback-card ${isEditing ? 'editing' : ''}`}>
                  {isEditing ? (
                    <div className="edit-form">
                      <div className="form-header">
                        <h3 className="form-title">Edit Feedback</h3>
                        <div className="form-actions">
                          <button onClick={saveEdit} className="btn btn-primary">
                            Save Changes
                          </button>
                          <button onClick={cancelEdit} className="btn btn-secondary">
                            Cancel
                          </button>
                        </div>
                      </div>

                      <div className="form-body">
                        <div className="form-group">
                          <label className="form-label">Name</label>
                          <input
                            name="name"
                            value={editForm.name}
                            onChange={onEditChange}
                            className="form-input"
                            placeholder="Enter name"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Email</label>
                          <input
                            name="email"
                            type="email"
                            value={editForm.email}
                            onChange={onEditChange}
                            className="form-input"
                            placeholder="Enter email"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Rating</label>
                          <select
                            name="rating"
                            value={editForm.rating}
                            onChange={onEditChange}
                            className="form-select"
                          >
                            {[1, 2, 3, 4, 5].map(n => (
                              <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                            ))}
                          </select>
                        </div>


                        <div className="form-group">
                          <label className="form-label">Feedback</label>
                          <textarea
                            name="feedback"
                            value={editForm.feedback}
                            onChange={onEditChange}
                            className="form-textarea"
                            rows={4}
                            placeholder="Enter feedback"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Photo</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={onEditFile}
                            className="form-file"
                          />
                        </div>

                        {editForm.photoPreviewUrl && (
                          <div className="photo-preview">
                            <img src={editForm.photoPreviewUrl} alt="Preview" />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="feedback-content">
                      {isDisplayableImage(getImageUrl(fb.photo)) && (
                        <div className="feedback-image">
                          <img
                            src={getImageUrl(fb.photo)}
                            alt="Feedback"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        </div>
                      )}

                      <div className="feedback-body">
                        <div className="feedback-header">
                          <div className="user-info">
                            <div className="avatar">
                              {(fb.name || 'A')[0].toUpperCase()}
                            </div>
                              <div className="user-details">
                                <div className="card-actions inline-top">
                                  <button
                                    onClick={() => startEdit(fb)}
                                    className="icon-btn"
                                    title="Edit"
                                  >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => confirmDelete(originalIdx)}
                                    className="icon-btn delete"
                                    title="Delete"
                                  >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                                    </svg>
                                  </button>
                                </div>
                                <h3 className="user-name">{fb.name || 'Anonymous'}</h3>
                                <p className="user-email">{fb.email}</p>
                              </div>
                            </div>
                        </div>

                        <div className="rating-container">
                          {renderStars(fb.rating || 0)}
                        </div>

                        <div className="feedback-message">
                          <p>{fb.message}</p>
                        </div>

                        {fb.createdAt && (
                          <div className="feedback-timestamp">
                            <svg className="clock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                            {new Date(fb.createdAt).toLocaleString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Confirm Delete</h3>
              <button
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this feedback? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-danger"
              >
                <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                </svg>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="toast success">
          <svg className="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span className="toast-message">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default ViewFeedback;