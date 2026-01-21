import React, { 
  useEffect, 
  useMemo, 
  useState, 
  useCallback, 
  useRef,
  useReducer
} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';
import './PackageFullDetails.css';

const API_BASE_URL = 'http://localhost:5000/packages';

// Advanced reducer for state management
const packageReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_PACKAGE':
      return { ...state, package: action.payload, error: null, loading: false };
    case 'SET_ACTIVE_INDEX':
      return { ...state, activeIndex: action.payload };
    case 'SET_QUANTITY':
      return { ...state, quantity: Math.max(1, action.payload) };
    case 'SET_DATE':
      return { ...state, selectedDate: action.payload };
    case 'TOGGLE_BOOKING':
      return { ...state, showBookingForm: !state.showBookingForm };
    case 'SET_FAVORITES':
      return { ...state, isFavorite: action.payload };
    case 'SET_RATING':
      return { ...state, userRating: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_VALIDATION_ERRORS':
      return { ...state, validationErrors: action.payload };
    case 'SET_RELATED':
      return { ...state, relatedPackages: action.payload };
    default:
      return state;
  }
};

// Advanced API Service
class AdvancedPackageAPI {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 15 * 60 * 1000;
    this.maxRetries = 3;
  }

  async fetchWithRetry(url, retries = 0) {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      return response.data;
    } catch (error) {
      if (retries < this.maxRetries && error.response?.status >= 500) {
        await new Promise((resolve) => 
          setTimeout(resolve, 1000 * Math.pow(2, retries))
        );
        return this.fetchWithRetry(url, retries + 1);
      }
      throw new Error(
        error.response?.data?.message ||
        error.message ||
        'Failed to fetch package details'
      );
    }
  }

  async getPackageById(id) {
    const cacheKey = `package_${id}`;
    const now = Date.now();
    const cached = this.cache.get(cacheKey);

    if (cached && now - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    try {
      const isNumericId = /^\d+$/.test(String(id));
      const url = isNumericId
        ? `${API_BASE_URL}/by-package-id/${id}`
        : `${API_BASE_URL}/mongo/${id}`;

      const data = await this.fetchWithRetry(url);
      this.cache.set(cacheKey, { data, timestamp: now });
      return data;
    } catch (error) {
      throw error;
    }
  }


  clearCache(id) {
    this.cache.delete(`package_${id}`);
  }

  clearAllCache() {
    this.cache.clear();
  }
}

const apiService = new AdvancedPackageAPI();

// Image optimizer hook
const useImageOptimizer = (images) => {
  const [optimizedImages, setOptimizedImages] = useState(new Map());

  const optimizeImage = useCallback((imagePath) => {
    if (optimizedImages.has(imagePath)) return;

    const img = new Image();
    img.onload = () => {
      setOptimizedImages((prev) => new Map([...prev, [imagePath, true]]));
    };
    img.onerror = () => {
      setOptimizedImages((prev) => new Map([...prev, [imagePath, false]]));
    };
    img.src = `http://localhost:5000/${imagePath}`;
  }, [optimizedImages]);

  useEffect(() => {
    images.forEach((image) => optimizeImage(image));
  }, [images, optimizeImage]);

  return optimizedImages;
};

// Booking validation hook
const useBookingValidation = () => {
  const validate = useCallback((bookingData) => {
    const errors = {};

    if (!bookingData.date) {
      errors.date = 'Travel date is required';
    }

    if (bookingData.date && new Date(bookingData.date) < new Date()) {
      errors.date = 'Please select a future date';
    }

    if (bookingData.quantity < 1) {
      errors.quantity = 'Quantity must be at least 1';
    }

    return { isValid: Object.keys(errors).length === 0, errors };
  }, []);

  return { validate };
};

// Rating Selector Component
const RatingSelector = ({ rating, onRatingChange }) => {
  return (
    <div className="rating-selector">
      <label>Rate this package:</label>
      <div className="stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            className={`star ${rating >= star ? 'active' : ''}`}
            onClick={() => onRatingChange(star)}
            aria-label={`Rate ${star} stars`}
            type="button"
            title={`${star} stars`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="rating-text">
        {rating > 0 && `${rating}/5 - ${['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating - 1]}`}
      </span>
    </div>
  );
};


// Main Component
function PackageFullDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const mountedRef = useRef(true);
  const autoPlayRef = useRef(null);

  const initialState = {
    package: null,
    loading: true,
    error: null,
    activeIndex: 0,
    quantity: 1,
    selectedDate: '',
    showBookingForm: false,
    isFavorite: false,
    userRating: 0,
    validationErrors: {},
    relatedPackages: [],
  };

  const [state, dispatch] = useReducer(packageReducer, initialState);
  const { validate } = useBookingValidation();
  
  const images = useMemo(() => {
    if (!state.package) return [];
    if (Array.isArray(state.package.photos)) return state.package.photos;
    if (state.package.photo) return [state.package.photo];
    return [];
  }, [state.package]);

  const optimizedImages = useImageOptimizer(images);

  // Fetch package details
  useEffect(() => {
    const fetchPackageDetails = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        const data = await apiService.getPackageById(id);

        if (mountedRef.current) {
          dispatch({ type: 'SET_PACKAGE', payload: data.packages });
          dispatch({ type: 'SET_ACTIVE_INDEX', payload: 0 });
        }
      } catch (err) {
        if (mountedRef.current) {
          dispatch({
            type: 'SET_ERROR',
            payload: err.message || 'Failed to load package details',
          });
        }
      }
    };

    if (id) {
      fetchPackageDetails();
    }

    return () => {
      mountedRef.current = false;
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [id]);

  // Auto-play gallery
  useEffect(() => {
    if (images.length <= 1 || !state.showBookingForm) return;

    autoPlayRef.current = setInterval(() => {
      dispatch({ type: 'SET_ACTIVE_INDEX', payload: (prev) => (prev + 1) % images.length });
    }, 5000);

    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [state.showBookingForm, images.length]);

  // Keyboard navigation
  useEffect(() => {
    if (images.length <= 1) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        dispatch({
          type: 'SET_ACTIVE_INDEX',
          payload: (state.activeIndex - 1 + images.length) % images.length,
        });
      }
      if (e.key === 'ArrowRight') {
        dispatch({
          type: 'SET_ACTIVE_INDEX',
          payload: (state.activeIndex + 1) % images.length,
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.activeIndex, images.length]);

  const hasGallery = images.length > 1;
  const currentImage = images[state.activeIndex];
  const imageUrl = currentImage ? `http://localhost:5000/${currentImage}` : null;

  const handleRetry = useCallback(() => {
    apiService.clearCache(id);
    dispatch({ type: 'CLEAR_ERROR' });
    dispatch({ type: 'SET_LOADING', payload: true });

    (async () => {
      try {
        const data = await apiService.getPackageById(id);
        if (mountedRef.current) {
          dispatch({ type: 'SET_PACKAGE', payload: data.packages });
        }
      } catch (err) {
        if (mountedRef.current) {
          dispatch({
            type: 'SET_ERROR',
            payload: err.message || 'Failed to load package details',
          });
        }
      }
    })();
  }, [id]);

  const handleBookingSubmit = useCallback(() => {
    const bookingData = {
      date: state.selectedDate,
      quantity: state.quantity,
    };

    const { isValid, errors } = validate(bookingData);

    if (!isValid) {
      dispatch({ type: 'SET_VALIDATION_ERRORS', payload: errors });
      return;
    }

    const bookingDetails = {
      packageId: state.package._id,
      packageName: state.package.packageName,
      quantity: state.quantity,
      date: state.selectedDate,
      price: state.package.Price,
      totalPrice: (() => {
        let price = state.package.Price || '0';
        if (typeof price === 'string') {
          price = price.replace(/\$/g, '').trim();
        }
        return (parseFloat(price) || 0) * state.quantity;
      })(),
      rating: state.userRating,
    };

    console.log('Booking confirmed:', bookingDetails);
    alert(`✓ Booking confirmed!\n\nPackage: ${bookingDetails.packageName}\nPersons: ${bookingDetails.quantity}\nDate: ${bookingDetails.date}\nTotal: $${bookingDetails.totalPrice.toLocaleString()}`);
    dispatch({ type: 'TOGGLE_BOOKING' });
  }, [state, validate]);

  const handleGalleryNav = useCallback((direction) => {
    if (!hasGallery) return;
    if (direction === 'prev') {
      dispatch({
        type: 'SET_ACTIVE_INDEX',
        payload: (state.activeIndex - 1 + images.length) % images.length,
      });
    } else {
      dispatch({
        type: 'SET_ACTIVE_INDEX',
        payload: (state.activeIndex + 1) % images.length,
      });
    }
  }, [hasGallery, images.length, state.activeIndex]);

  return (
    <div className="full-details-page">
        <UnifiedNav />
      <div className="packages-container">
        <div className="packages-header">
          <h1>Package Details</h1>
          <div className="header-actions">
            <button
              className={`favorite-btn ${state.isFavorite ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_FAVORITES', payload: !state.isFavorite })}
              aria-label="Add to favorites"
              title={state.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {state.isFavorite ? '❤️' : '🤍'}
            </button>
            <button
              onClick={() => navigate(-1)}
              className="back-btn"
              aria-label="Go back to previous page"
            >
              ← Back
            </button>
          </div>
        </div>

       

        {state.error && (
          <div className="error-state" role="alert">
            <div className="error-icon">⚠️</div>
            <p>{state.error}</p>
            <button
              type="button"
              className="retry-btn"
              onClick={handleRetry}
            >
              Try Again
            </button>
          </div>
        )}

        {!state.loading && !state.error && state.package && (
          <>
            <div className="pf-wrap">
              <div className="pf-left">
                <div className="gallery-section" aria-label="Package images gallery">
                  <div className="hero-media">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={state.package.packageName || 'Package image'}
                        className={`hero-image ${optimizedImages.get(currentImage) ? 'loaded' : ''}`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="hero-placeholder">
                        <span>📸</span>
                        <p>{state.package.packageName}</p>
                      </div>
                    )}

                    {hasGallery && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous image"
                          className="hero-nav hero-nav-prev"
                          onClick={() => handleGalleryNav('prev')}
                          title="Previous (← arrow key)"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          aria-label="Next image"
                          className="hero-nav hero-nav-next"
                          onClick={() => handleGalleryNav('next')}
                          title="Next (→ arrow key)"
                        >
                          ›
                        </button>
                        <div className="image-counter">
                          {state.activeIndex + 1} / {images.length}
                        </div>
                      </>
                    )}
                  </div>

                  {images.length > 1 && (
                    <div className="thumbs-container">
                      <div className="thumbs" role="tablist" aria-label="Image thumbnails">
                        {images.map((photo, i) => (
                          <button
                            type="button"
                            key={i}
                            className={`thumb ${i === state.activeIndex ? 'active' : ''}`}
                            onClick={() => dispatch({ type: 'SET_ACTIVE_INDEX', payload: i })}
                            aria-label={`Show image ${i + 1}`}
                            aria-selected={i === state.activeIndex}
                            role="tab"
                          >
                            <img
                              src={`http://localhost:5000/${photo}`}
                              alt={`Package ${i + 1}`}
                              loading="lazy"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="about-card">
                  <h2>About This Package</h2>
                  <p className="about-text">
                    {state.package.Description || 'No description provided for this package.'}
                  </p>
                </div>
              </div>

              <aside className="pf-right">
                <div className="info-card">
                  <div className="card-header">
                    <h2 className="title">{state.package.packageName}</h2>
                    {state.package.Price && (
                      <div className="price-section">
                        <span className="price-label">From</span>
                        <span className="price-value">
                          ${(() => {
                            let price = state.package.Price;
                            console.log('Package price:', price, 'Type:', typeof price);
                            
                            // Remove any existing $ symbols from the price
                            if (typeof price === 'string') {
                              price = price.replace(/\$/g, '').trim();
                            }
                            
                            if (typeof price === 'number') {
                              return price.toLocaleString();
                            }
                            
                            if (typeof price === 'string') {
                              const numPrice = parseFloat(price);
                              if (!isNaN(numPrice) && numPrice > 0) {
                                return numPrice.toLocaleString();
                              }
                              return price; // Show raw string if can't parse
                            }
                            
                            return String(price);
                          })()}
                        </span>
                      </div>
                    )}
                  </div>

                  <ul className="facts" aria-label="Package information">
                    {state.package.Destination && (
                      <li className="fact-item">
                        <span className="fact-label">📍 Destination</span>
                        <div className="fact-value">
                          {Array.isArray(state.package.Destination) ? (
                            <ul className="destination-list">
                              {state.package.Destination.map((dest, index) => (
                                <li key={index} className="destination-item">{dest}</li>
                              ))}
                            </ul>
                          ) : (
                            <strong>{state.package.Destination}</strong>
                          )}
                        </div>
                      </li>
                    )}
                    {state.package.Duration && (
                      <li className="fact-item">
                        <span className="fact-label">⏱️ Duration</span>
                        <strong className="fact-value">{state.package.Duration}</strong>
                      </li>
                    )}
                    {state.package.vehicleType && (
                      <li className="fact-item">
                        <span className="fact-label">🚗 Vehicle</span>
                        <strong className="fact-value">{state.package.vehicleType}</strong>
                      </li>
                    )}
                    {state.package.maxVisitors && (
                      <li className="fact-item">
                        <span className="fact-label">👥 Max Visitors</span>
                        <strong className="fact-value">{state.package.maxVisitors}</strong>
                      </li>
                    )}
                    {state.package.packageType && (
                      <li className="fact-item">
                        <span className="fact-label">🏷️ Type</span>
                        <strong className="fact-value">{state.package.packageType}</strong>
                      </li>
                    )}
                  </ul>

                  <div className="booking-section">
                    <button
                      type="button"
                      className="book-now-btn"
                      onClick={() => {
                        let user = null;
                        try {
                          const stored = localStorage.getItem('userInfo');
                          if (stored) {
                            const parsed = JSON.parse(stored);
                            user = parsed?.user || parsed || null;
                          }
                        } catch (_) {}
                        // Pass package data to booking form
                        const packageData = {
                          packageId: state.package._id,
                          packageName: state.package.packageName,
                          vehicleType: state.package.vehicleType,
                          maxVisitors: state.package.maxVisitors,
                          price: state.package.Price,
                          duration: state.package.Duration,
                          destinations: state.package.Destination
                        };
                        
                        navigate('/bookings/add', { 
                          state: { 
                            user,
                            packageData 
                          } 
                        });
                      }}
                    >
                      Book Now
                    </button>

                    
                  </div>
                </div>
              </aside>
            </div>

          </>
        )}
      </div>
    </div>
  );
}

export default PackageFullDetails;