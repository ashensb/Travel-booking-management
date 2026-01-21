import React from 'react'
import { useNavigate } from 'react-router-dom'
import './Explore.css'

function Explore() {
  const navigate = useNavigate()

  return (
    <div className="explore-page">
      <div className="explore-container">
        {/* Header with Navigation Buttons */}
        <div className="explore-header">
          <div className="explore-title">
            <h1>Explore Taprobane Travels</h1>
            <p>Discover amazing destinations and services in Sri Lanka</p>
          </div>
          <div className="header-buttons">
            <button 
              className="home-btn" 
              onClick={() => navigate('/')}
              title="Back to Home"
            >
              <span className="home-icon">🏠</span>
              <span className="home-text">Back to Home</span>
            </button>
            <button 
              className="profile-btn" 
              onClick={() => navigate('/ProfileCustomer')}
              title="View My Profile"
            >
              <span className="profile-icon">👤</span>
              <span className="profile-text">My Profile</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="explore-content">
          <div className="welcome-section">
            <h2>Welcome to Taprobane Travels!</h2>
            <p>Your gateway to discovering the beautiful island of Sri Lanka. From pristine beaches to ancient temples, from wildlife safaris to cultural experiences - we have it all!</p>
          </div>

          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">🏨</div>
              <h3>Hotels & Accommodation</h3>
              <p>Find the perfect place to stay during your Sri Lankan adventure</p>
            </div>
            
            <div className="service-card">
              <div className="service-icon">🚗</div>
              <h3>Transportation</h3>
              <p>Reliable taxi services and vehicle rentals for your travels</p>
            </div>
            
            <div className="service-card">
              <div className="service-icon">🗺️</div>
              <h3>Tour Guides</h3>
              <p>Expert local guides to show you the best of Sri Lanka</p>
            </div>
            
            <div className="service-card">
              <div className="service-icon">🍽️</div>
              <h3>Restaurants</h3>
              <p>Discover authentic Sri Lankan cuisine and dining experiences</p>
            </div>
          </div>

          <div className="features-section">
            <h3>Why Choose Taprobane Travels?</h3>
            <div className="features-list">
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                <span>Local expertise and insider knowledge</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                <span>Competitive prices and great value</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                <span>24/7 customer support</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">✓</span>
                <span>Easy booking and payment system</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Explore
