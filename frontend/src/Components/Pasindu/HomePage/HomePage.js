import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';
import UserShowingPackages from '../../Dilika/UserShowingPackages/UserShowingPackages';
import UnifiedNav from '../../UnifiedNav/UnifiedNav';

const HomePage = () => {
  const [activeTab, setActiveTab] = useState('location');
  const [searchData, setSearchData] = useState({
    location: '',
    hotel: '',
    vehicle: '',
    guide: ''
  });
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [expandedReviewId, setExpandedReviewId] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState(null);
  const [currentReviewPage, setCurrentReviewPage] = useState(0);
  const [email, setEmail] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  // Memoized popular packages data
  const popularPackages = useMemo(() => [
    {
      id: 1,
      name: 'Sigiriya Rock Fortress Tour',
      price: 150,
      location: 'Sigiriya, Central Province',
      image: 'sigiriya.jpg',
      rating: 4.8,
      duration: '2 Days',
      description: 'Explore the ancient rock fortress'
    },
    {
      id: 2,
      name: 'Ella Scenic Train Journey',
      price: 120,
      location: 'Ella, Uva Province',
      image: 'ella.jpg',
      rating: 4.9,
      duration: '1 Day',
      description: 'Most scenic train ride in the world'
    },
    {
      id: 3,
      name: 'Galle Fort Heritage Walk',
      price: 80,
      location: 'Galle, Southern Province',
      image: 'galle.jpg',
      rating: 4.7,
      duration: '1 Day',
      description: 'UNESCO World Heritage Site tour'
    },
    {
      id: 4,
      name: 'Kandy Cultural Experience',
      price: 100,
      location: 'Kandy, Central Province',
      image: 'kandy.jpg',
      rating: 4.6,
      duration: '2 Days',
      description: 'Temple of the Tooth and cultural shows'
    },
    {
      id: 5,
      name: 'Yala Safari Adventure',
      price: 200,
      location: 'Yala, Southern Province',
      image: 'yala.jpg',
      rating: 4.9,
      duration: '1 Day',
      description: 'Wildlife safari with leopard sightings'
    },
    {
      id: 6,
      name: 'Nuwara Eliya Tea Plantation',
      price: 90,
      location: 'Nuwara Eliya, Central Province',
      image: 'nuwara.jpg',
      rating: 4.5,
      duration: '2 Days',
      description: 'Tea factory tours and hill country beauty'
    }
  ], []);

  // Initialize featured packages
  useEffect(() => {
    setFeaturedPackages(popularPackages);
  }, [popularPackages]);

  // Fetch reviews with improved error handling
  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    setReviewsError(null);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const res = await fetch('http://localhost:5000/allreviews', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Failed to fetch reviews: ${res.status}`);
      }

      const data = await res.json();
      const reviewsList = Array.isArray(data) 
        ? data 
        : (Array.isArray(data.allReviews) ? data.allReviews : []);
      
      const normalized = reviewsList.map(r => {
        let photoUrl = null;
        if (r.photo) {
          if (/^https?:\/\//i.test(r.photo)) {
            photoUrl = r.photo;
          } else {
            const filename = String(r.photo).replace(/^\\?\/?uploads[\\/]/i, '');
            photoUrl = `http://localhost:5000/uploads/${filename}`;
          }
        }
        return { ...r, photoUrl };
      });
      
      const sorted = normalized.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB - dateA;
      });
      
      setReviews(sorted);
    } catch (err) {
      if (err.name === 'AbortError') {
        setReviewsError('Request timeout. Please try again.');
      } else {
        console.error('Failed to load reviews', err);
        setReviewsError('Unable to load reviews. Please try again later.');
      }
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSearch = useCallback(() => {
    const activeData = searchData[activeTab];
    if (!activeData) {
      alert('Please enter search criteria');
      return;
    }
    console.log('Searching:', { type: activeTab, query: activeData });
    alert(`Searching for ${activeTab}: ${activeData}`);
  }, [searchData, activeTab]);

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
  }, []);

  const handleInputChange = useCallback((field, value) => {
    setSearchData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleNewsletterSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setNewsletterMessage('Please enter your email');
      return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterMessage('Please enter a valid email');
      return;
    }
    
    setIsSubscribing(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setNewsletterMessage('✓ Successfully subscribed!');
      setEmail('');
      setTimeout(() => setNewsletterMessage(''), 3000);
    } catch (error) {
      setNewsletterMessage('Subscription failed. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  }, [email]);

  // Review carousel controls
  const reviewsPerPage = 3;
  const totalPages = Math.ceil(reviews.length / reviewsPerPage);
  
  const displayedReviews = useMemo(() => {
    return reviews.slice(
      currentReviewPage * reviewsPerPage,
      (currentReviewPage + 1) * reviewsPerPage
    );
  }, [reviews, currentReviewPage, reviewsPerPage]);

  const nextReviews = useCallback(() => {
    setCurrentReviewPage(prev => (prev + 1) % totalPages);
  }, [totalPages]);

  const prevReviews = useCallback(() => {
    setCurrentReviewPage(prev => (prev - 1 + totalPages) % totalPages);
  }, [totalPages]);

  // Memoized statistics
  const stats = useMemo(() => ({
    packages: featuredPackages.length,
    reviews: reviews.length,
    avgRating: reviews.length > 0 
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
      : '0',
    customers: '1000+'
  }), [featuredPackages.length, reviews]);

  const searchTabs = useMemo(() => [
    { id: 'location', icon: '📍', label: 'Location', sub: 'Where are you going?' },
    { id: 'hotel', icon: '🏨', label: 'Hotels', sub: 'Where are you staying?' },
    { id: 'vehicle', icon: '🚗', label: 'Vehicle', sub: 'How are you traveling?' },
    { id: 'guide', icon: '👤', label: 'Tour Guides', sub: 'Who is guiding you?' }
  ], []);

  
  return (
    
    <div className="page" >
      <UnifiedNav />
      <div className="container">
        
        {/* Hero Banner - Full Width */}
        <section className="hero-banner">
          <div className="hero-overlay">
            
            <h1 className="hero1" >
              Enjoy Your Dream
              <br />
              Vacation
            </h1>
            <p className="hero-sub">
              Book Hotels, Flights and Stay packages at the
              <br />
              lowest price
            </p>

           
          </div>
        </section>

        {/* Statistics Bar - Full Width */}
        <section className="stats-bar">
          {[
            { number: stats.packages, label: 'Tour Packages' },
            { number: stats.customers, label: 'Happy Customers' },
            { number: stats.avgRating, label: 'Average Rating' },
            { number: stats.reviews, label: 'Customer Reviews' }
          ].map((stat, idx) => (
            <div key={idx} className="stat-item">
              <div className="stat-number">{stat.number}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </section>


        {/* UserShowingPackages under Popular Packages */}
        <section className="section packages-section">
          <div className="inner-wrapper">
            <UserShowingPackages />
          </div>
        </section>

        {/* User Reviews Section - Full Width */}
        <section className="section reviews-section">
          <div className="section-header">
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle">Real experiences from travelers who've explored Sri Lanka with us</p>
          </div>

          {reviewsLoading && (
            <div className="reviews-loading">
              <div className="spinner"></div>
              <p>Loading reviews...</p>
            </div>
          )}

          {reviewsError && (
            <div className="reviews-error">
              <p className="error">⚠️ {reviewsError}</p>
              <button onClick={fetchReviews} className="btn try-again">Try Again</button>
            </div>
          )}

          {!reviewsLoading && !reviewsError && reviews.length === 0 && (
            <div className="reviews-empty">
              <p>No reviews yet. Be the first to share your experience!</p>
              <Link to="/feedback">
                <button className="btn btn-primary leave-feedback">Leave Feedback</button>
              </Link>
            </div>
          )}

          {!reviewsLoading && !reviewsError && reviews.length > 0 && (
            <>
              <div className="reviews-carousel">
                <button 
                  className="carousel-btn prev" 
                  onClick={prevReviews}
                  disabled={totalPages <= 1}
                  aria-hidden={totalPages <= 1}
                >
                  ❮
                </button>

                <div className="reviews-grid">
                  {displayedReviews.map((r) => (
                    <article key={r._id || r.id || Math.random()} className="review-card">
                      <div className="review-top">
                        {r.photoUrl ? (
                          <img src={r.photoUrl} alt="reviewer" className="review-avatar" />
                        ) : (
                          <div className="review-avatar placeholder">
                            {(r.name || 'A').charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="review-meta">
                          <div className="review-name">{r.name || 'Anonymous'}</div>
                          <div className="review-date">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}</div>
                        </div>
                        {r.rating && (
                          <div className="review-rating-badge">⭐ {r.rating}</div>
                        )}
                      </div>
                      <div className="review-body">{r.feedback || r.message || r.details || r.description || 'Great experience!'}</div>
                      <div className="review-footer">
                        <button
                          onClick={() => setExpandedReviewId(expandedReviewId === (r._id || r.id) ? null : (r._id || r.id))}
                          className="review-link"
                          aria-expanded={expandedReviewId === (r._id || r.id)}
                        >
                          {expandedReviewId === (r._id || r.id) ? 'Hide Details ↑' : 'Read More →'}
                        </button>
                        <span className="review-date-small">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}</span>
                      </div>

                      {expandedReviewId === (r._id || r.id) && (
                        <div className="review-expanded">
                          <div className="expanded-inner">
                            {r.photoUrl && (
                              <img src={r.photoUrl} alt="review" className="expanded-photo" />
                            )}
                            <div className="expanded-meta">
                              <div className="expanded-name">{r.name || 'Anonymous'}</div>
                              {r.email && <a href={`mailto:${r.email}`} className="expanded-email">{r.email}</a>}
                              <div className="expanded-rating"><strong>Rating:</strong> {r.rating || '—'} / 5</div>
                              <div className="expanded-text">{r.feedback || r.message || r.details || r.description || 'No further details.'}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>

                <button 
                  className="carousel-btn next" 
                  onClick={nextReviews}
                  disabled={totalPages <= 1}
                  aria-hidden={totalPages <= 1}
                >
                  ❯
                </button>
              </div>

              <div className="carousel-dots">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    className={`dot ${currentReviewPage === idx ? 'active' : ''}`}
                    onClick={() => setCurrentReviewPage(idx)}
                  />
                ))}
              </div>

              <div className="center">
                <Link to="/view-feedback">
                  <button className="btn btn-secondary view-all">View All Review</button>
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Why Choose Us Section - Full Width */}
        <section className="section features-section">
          <h2 className="section-title">Why Choose Thaprobane?</h2>
          <div className="features-grid">
            {[
              { icon: '💰', title: 'Best Prices', text: 'Get the most competitive rates for hotels, tours, and travel packages in Sri Lanka' },
              { icon: '🌟', title: 'Quality Service', text: 'Verified hotels, experienced guides, and reliable transportation for your comfort' },
              { icon: '🎯', title: 'Custom Packages', text: 'Tailor-made itineraries designed to match your preferences and budget' },
              { icon: '🛡️', title: 'Safe & Secure', text: 'Secure bookings with 24/7 customer support throughout your journey' }
            ].map((feature, idx) => (
              <div key={idx} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-text">{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        

        {/* Footer - Full Width */}
        <footer className="footer">
          <div className="footer-grid">
            <div className="foot-col">
              <h4 className="foot-title">About Thaprobane</h4>
              <p className="foot-text">
                Your trusted travel companion for exploring the beautiful island of Sri Lanka. 
                We offer comprehensive travel solutions including hotels, tours, transportation, 
                and expert local guides to make your vacation unforgettable.
              </p>
            </div>

            <div className="foot-col">
              <h4 className="foot-title">Quick Links</h4>
              <ul className="foot-links">
                {[
                  { to: '/packages', text: 'Tour Packages' },
                  { to: '/hotels', text: 'Hotels' },
                  { to: '/vehicles', text: 'Vehicle Rentals' },
                  { to: '/guides', text: 'Tour Guides' },
                  { to: '/about', text: 'About Us' },
                  { to: '/feedback', text: 'Leave Feedback' }
                ].map((link, idx) => (
                  <li key={idx}>
                    <Link to={link.to} className="footer-link">
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="foot-col">
              <h4 className="foot-title">Contact Us</h4>
              <p className="foot-text">
                📧 <a href="mailto:info@thaprobane.lk" className="footer-link">info@thaprobane.lk</a>
                <br />
                📞 <a href="tel:+94112345678" className="footer-link">+94 11 234 5678</a>
                <br />
                📍 123 Galle Road, Colombo 03
                <br />
                Sri Lanka
              </p>
            </div>

            <div className="foot-col">
              <h4 className="foot-title">Follow Us</h4>
              <div className="social-links">
                {[
                  { href: 'https://facebook.com', icon: '📘', label: 'Facebook' },
                  { href: 'https://instagram.com', icon: '📷', label: 'Instagram' },
                  { href: 'https://twitter.com', icon: '🐦', label: 'Twitter' },
                  { href: 'https://youtube.com', icon: '📹', label: 'YouTube' }
                ].map((social, idx) => (
                  <a 
                    key={idx}
                    href={social.href} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="social-link" 
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
              <p className="foot-text">
                Stay connected for exclusive deals and travel inspiration!
              </p>
            </div>
          </div>
        </footer>

        
      </div>

      
    </div>
  );
};

export default HomePage;