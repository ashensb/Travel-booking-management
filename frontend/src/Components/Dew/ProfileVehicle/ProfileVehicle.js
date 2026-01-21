import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProfileVehicle.css'

function ProfileVehicle() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState({
    businessName: 'Taprobane Vehicle Rentals',
    email: 'vehicle@taprobane.com',
    phone: '+94 71 987 6543',
    address: '456 Airport Road, Colombo 12, Sri Lanka',
    bio: 'Professional vehicle rental service with a wide range of cars, vans, and buses for all your travel needs.',
    category: 'Vehicle Provider',
    vehicleTypes: ['Car', 'Van', 'Bus', 'SUV'],
    fleetSize: 50,
    availableVehicles: 35,
    serviceAreas: ['Colombo', 'Kandy', 'Galle', 'Negombo', 'Anuradhapura'],
    features: ['AC', 'GPS', 'Driver', 'Insurance', '24/7 Support'],
    hourlyRate: '$15',
    dailyRate: '$80',
    joinDate: '2024-01-01',
    status: 'Active'
  })
  const [editData, setEditData] = useState({ ...profileData })

  // Load service provider data from localStorage on component mount
  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo)
        if (parsedUserInfo.type === 'service-provider' && parsedUserInfo.user && parsedUserInfo.category === 'Vehicle Provider') {
          const user = parsedUserInfo.user
          // Keep original design but use actual user data for name, email, phone
          const formattedData = {
            businessName: user.name || 'Taprobane Vehicle Rentals',
            email: user.gmail || 'vehicle@taprobane.com',
            phone: user.phoneNumber || '+94 71 987 6543',
            address: user.location || '456 Airport Road, Colombo 12, Sri Lanka',
            bio: 'Professional vehicle rental service with a wide range of cars, vans, and buses for all your travel needs.',
            category: 'Vehicle Provider',
            vehicleTypes: ['Car', 'Van', 'Bus', 'SUV'],
            fleetSize: 50,
            availableVehicles: 35,
            serviceAreas: ['Colombo', 'Kandy', 'Galle', 'Negombo', 'Anuradhapura'],
            features: ['AC', 'GPS', 'Driver', 'Insurance', '24/7 Support'],
            hourlyRate: '$15',
            dailyRate: '$80',
            joinDate: '2024-01-01',
            status: 'Active',
            _id: user._id
          }
          setProfileData(formattedData)
          setEditData(formattedData)
        } else {
          alert('Please log in as a Vehicle Provider to access this page.')
          navigate('/login')
        }
      } catch (error) {
        console.error('Error parsing user info:', error)
        navigate('/login')
      }
    } else {
      alert('Please log in to access your profile.')
      navigate('/login')
    }
    setLoading(false)
  }, [navigate])

  useEffect(() => {
    if (isEditing) {
      setEditData({ ...profileData })
    }
  }, [isEditing, profileData])

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = () => {
    setProfileData({ ...editData })
    setIsEditing(false)
    alert('Profile updated successfully!')
  }

  const handleCancel = () => {
    setEditData({ ...profileData })
    setIsEditing(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('userInfo')
    alert('Logged out successfully!')
    navigate('/login')
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setEditData(prev => ({ ...prev, [name]: value }))
  }

  const handleArrayChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value.split(',').map(item => item.trim()).filter(item => item)
    }))
  }

  const recentBookings = [
    { id: 1, customer: 'John Smith', vehicle: 'Toyota Corolla', duration: '2 days', date: '2024-01-15', status: 'Completed', amount: '$160' },
    { id: 2, customer: 'Sarah Johnson', vehicle: 'Honda Van', duration: '1 day', date: '2024-01-12', status: 'Completed', amount: '$80' },
    { id: 3, customer: 'Mike Wilson', vehicle: 'Toyota Bus', duration: '3 days', date: '2024-01-10', status: 'Completed', amount: '$240' }
  ]

  const upcomingBookings = [
    { id: 1, customer: 'Alice Brown', vehicle: 'Nissan SUV', duration: '1 day', date: '2024-02-20', status: 'Confirmed' },
    { id: 2, customer: 'Bob Davis', vehicle: 'Toyota Car', duration: '2 days', date: '2024-02-25', status: 'Pending' }
  ]

  const vehicleFleet = [
    { type: 'Car', total: 20, available: 12, model: 'Toyota Corolla', rate: '$80/day' },
    { type: 'Van', total: 15, available: 8, model: 'Honda Odyssey', rate: '$100/day' },
    { type: 'SUV', total: 10, available: 10, model: 'Nissan X-Trail', rate: '$120/day' },
    { type: 'Bus', total: 5, available: 5, model: 'Toyota Coaster', rate: '$200/day' }
  ]

  // Show loading state
  if (loading) {
    return (
      <div className="vehicle-profile-page">
        <div className="vehicle-profile-container">
          <div className="loading-state">
            <h2>Loading your profile...</h2>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="vehicle-profile-page">
      <div className="vehicle-profile-container">
        {/* Logout Button */}
        <div className="vehicle-profile-back">
          <button 
            className="back-to-explore-btn" 
            onClick={handleLogout}
            title="Log Out"
          >
            <span className="back-icon">←</span>
            <span className="back-text">LOG OUT</span>
          </button>
        </div>

        {/* Header */}
        <div className="vehicle-profile-header">
          <div className="vehicle-avatar">
            <div className="vehicle-avatar-circle">
              {profileData.businessName.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="vehicle-profile-info">
            <h1>{profileData.businessName}</h1>
            <p className="vehicle-email">{profileData.email}</p>
            <div className="vehicle-badges">
              <span className="vehicle-category">{profileData.category}</span>
              <span className="vehicle-fleet">Fleet: {profileData.fleetSize}</span>
              <span className="vehicle-status">{profileData.status}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="vehicle-tab-navigation">
          <button 
            className={`vehicle-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button 
            className={`vehicle-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            Bookings
          </button>
          <button 
            className={`vehicle-tab-btn ${activeTab === 'fleet' ? 'active' : ''}`}
            onClick={() => setActiveTab('fleet')}
          >
            Fleet
          </button>
          <button 
            className={`vehicle-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="vehicle-tab-content">
          {activeTab === 'profile' && (
            <div className="vehicle-profile-section">
              <div className="vehicle-section-header">
                <h2>Vehicle Provider Profile</h2>
                {!isEditing && (
                  <button className="vehicle-edit-btn" onClick={handleEdit}>
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="vehicle-edit-form">
                  <div className="vehicle-form-group">
                    <label>Business Name (Cannot be changed)</label>
                    <input
                      type="text"
                      name="businessName"
                      value={editData.businessName}
                      disabled
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Email (Cannot be changed)</label>
                    <input
                      type="email"
                      name="email"
                      value={editData.email}
                      disabled
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={editData.address}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Enter business address"
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Bio</label>
                    <textarea
                      name="bio"
                      value={editData.bio}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Describe your vehicle rental service..."
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Vehicle Types (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.vehicleTypes.join(', ')}
                      onChange={(e) => handleArrayChange('vehicleTypes', e.target.value)}
                      placeholder="Car, Van, Bus, SUV"
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Service Areas (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.serviceAreas.join(', ')}
                      onChange={(e) => handleArrayChange('serviceAreas', e.target.value)}
                      placeholder="Colombo, Kandy, Galle, Negombo"
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Features (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.features.join(', ')}
                      onChange={(e) => handleArrayChange('features', e.target.value)}
                      placeholder="AC, GPS, Driver, Insurance, 24/7 Support"
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Hourly Rate</label>
                    <input
                      type="text"
                      name="hourlyRate"
                      value={editData.hourlyRate}
                      onChange={handleInputChange}
                      placeholder="e.g., $15"
                    />
                  </div>
                  <div className="vehicle-form-group">
                    <label>Daily Rate</label>
                    <input
                      type="text"
                      name="dailyRate"
                      value={editData.dailyRate}
                      onChange={handleInputChange}
                      placeholder="e.g., $80"
                    />
                  </div>
                  <div className="vehicle-form-actions">
                    <button className="vehicle-btn vehicle-btn-primary" onClick={handleSave}>
                      Save Changes
                    </button>
                    <button className="vehicle-btn vehicle-btn-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="vehicle-profile-details">
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Business Name:</span>
                    <span className="vehicle-value">{profileData.businessName}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Email:</span>
                    <span className="vehicle-value">{profileData.email}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Phone:</span>
                    <span className="vehicle-value">{profileData.phone}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Address:</span>
                    <span className="vehicle-value">{profileData.address}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Bio:</span>
                    <span className="vehicle-value">{profileData.bio}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Vehicle Types:</span>
                    <span className="vehicle-value">{profileData.vehicleTypes.join(', ')}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Fleet Size:</span>
                    <span className="vehicle-value">{profileData.fleetSize} vehicles</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Available:</span>
                    <span className="vehicle-value">{profileData.availableVehicles} vehicles</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Service Areas:</span>
                    <span className="vehicle-value">{profileData.serviceAreas.join(', ')}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Features:</span>
                    <span className="vehicle-value">{profileData.features.join(', ')}</span>
                  </div>
                  <div className="vehicle-detail-item">
                    <span className="vehicle-label">Rates:</span>
                    <span className="vehicle-value">{profileData.hourlyRate}/hour, {profileData.dailyRate}/day</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="vehicle-bookings-section">
              <h2>Booking Management</h2>
              
              <div className="bookings-stats">
                <div className="stat-card">
                  <h3>Total Fleet</h3>
                  <div className="stat-value">{profileData.fleetSize}</div>
                </div>
                <div className="stat-card">
                  <h3>Available</h3>
                  <div className="stat-value">{profileData.availableVehicles}</div>
                </div>
                <div className="stat-card">
                  <h3>Upcoming Bookings</h3>
                  <div className="stat-value">{upcomingBookings.length}</div>
                </div>
              </div>

              <div className="bookings-sections">
                <div className="recent-bookings">
                  <h3>Recent Bookings</h3>
                  <div className="bookings-list">
                    {recentBookings.map(booking => (
                      <div key={booking.id} className="booking-item">
                        <div className="booking-info">
                          <h4>{booking.customer}</h4>
                          <p>{booking.vehicle} - {booking.duration} ({booking.date})</p>
                          <span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span>
                        </div>
                        <div className="booking-amount">{booking.amount}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="upcoming-bookings">
                  <h3>Upcoming Bookings</h3>
                  <div className="bookings-list">
                    {upcomingBookings.map(booking => (
                      <div key={booking.id} className="booking-item">
                        <div className="booking-info">
                          <h4>{booking.customer}</h4>
                          <p>{booking.vehicle} - {booking.duration} ({booking.date})</p>
                          <span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span>
                        </div>
                        <div className="booking-actions">
                          <button className="vehicle-btn vehicle-btn-primary">View Details</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'fleet' && (
            <div className="vehicle-fleet-section">
              <h2>Fleet Management</h2>
              
              <div className="fleet-grid">
                {vehicleFleet.map(vehicle => (
                  <div key={vehicle.type} className="fleet-card">
                    <h3>{vehicle.type} - {vehicle.model}</h3>
                    <div className="fleet-stats">
                      <div className="fleet-stat">
                        <span className="fleet-stat-label">Total:</span>
                        <span className="fleet-stat-value">{vehicle.total}</span>
                      </div>
                      <div className="fleet-stat">
                        <span className="fleet-stat-label">Available:</span>
                        <span className="fleet-stat-value">{vehicle.available}</span>
                      </div>
                      <div className="fleet-stat">
                        <span className="fleet-stat-label">Rate:</span>
                        <span className="fleet-stat-value">{vehicle.rate}</span>
                      </div>
                    </div>
                    <div className="fleet-actions">
                      <button className="vehicle-btn vehicle-btn-primary">Manage Fleet</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="vehicle-settings-section">
              <h2>Vehicle Provider Settings</h2>
              <div className="vehicle-settings-list">
                <div className="vehicle-setting-item">
                  <div className="vehicle-setting-info">
                    <h3>Booking Notifications</h3>
                    <p>Receive notifications about new vehicle bookings</p>
                  </div>
                  <label className="vehicle-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="vehicle-slider"></span>
                  </label>
                </div>
                <div className="vehicle-setting-item">
                  <div className="vehicle-setting-info">
                    <h3>Availability Status</h3>
                    <p>Show your vehicle availability to customers</p>
                  </div>
                  <label className="vehicle-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="vehicle-slider"></span>
                  </label>
                </div>
                <div className="vehicle-setting-item">
                  <div className="vehicle-setting-info">
                    <h3>Maintenance Alerts</h3>
                    <p>Get notified about vehicle maintenance schedules</p>
                  </div>
                  <label className="vehicle-toggle">
                    <input type="checkbox" />
                    <span className="vehicle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfileVehicle
