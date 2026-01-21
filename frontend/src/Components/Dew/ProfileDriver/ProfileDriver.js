import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProfileDriver.css'

function ProfileDriver() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState({
    businessName: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    category: 'Driver',
    licenseNumber: '',
    vehicleType: '',
    vehicleModel: '',
    vehicleYear: '',
    languages: [],
    serviceAreas: [],
    experience: '',
    rating: 0,
    totalRides: 0,
    hourlyRate: '',
    dailyRate: '',
    joinDate: '',
    status: 'Active'
  })
  const [rides, setRides] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [showAddVehicleForm, setShowAddVehicleForm] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState(null)
  const [newVehicle, setNewVehicle] = useState({
    type: '',
    model: '',
    year: '',
    licensePlate: '',
    features: '',
    description: ''
  })
  const [editData, setEditData] = useState({ ...profileData })

  // Load service provider data from localStorage on component mount
  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo)
        if (parsedUserInfo.type === 'service-provider' && parsedUserInfo.user && parsedUserInfo.category === 'Driver') {
          const user = parsedUserInfo.user
          // Use only basic user data from signup, let SP add other details manually
          const formattedData = {
            businessName: user.name || '',
            email: user.gmail || '',
            phone: user.phoneNumber || '',
            address: user.location || '',
            bio: '',
            category: 'Driver',
            licenseNumber: '',
            vehicleType: '',
            vehicleModel: '',
            vehicleYear: '',
            languages: [],
            serviceAreas: [],
            experience: '',
            rating: 0,
            totalRides: 0,
            hourlyRate: '',
            dailyRate: '',
            joinDate: new Date().toISOString().split('T')[0],
            status: 'Active',
            _id: user._id
          }
          setProfileData(formattedData)
          setEditData(formattedData)
        } else {
          alert('Please log in as a Driver to access this page.')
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

  // Vehicle management functions
  const handleAddVehicle = () => {
    if (newVehicle.type && newVehicle.model && newVehicle.year) {
      const vehicleToAdd = {
        id: Date.now(),
        ...newVehicle,
        features: newVehicle.features.length > 0 ? newVehicle.features.split(',').map(item => item.trim()) : []
      }
      setVehicles([...vehicles, vehicleToAdd])
      setNewVehicle({
        type: '',
        model: '',
        year: '',
        licensePlate: '',
        features: '',
        description: ''
      })
      setShowAddVehicleForm(false)
      alert('Vehicle added successfully!')
    } else {
      alert('Please fill in all required fields (Type, Model, Year)')
    }
  }

  const handleEditVehicle = (vehicle) => {
    setEditingVehicle(vehicle)
    setNewVehicle({
      type: vehicle.type,
      model: vehicle.model,
      year: vehicle.year,
      licensePlate: vehicle.licensePlate || '',
      features: Array.isArray(vehicle.features) ? vehicle.features.join(', ') : '',
      description: vehicle.description || ''
    })
    setShowAddVehicleForm(true)
  }

  const handleUpdateVehicle = () => {
    if (newVehicle.type && newVehicle.model && newVehicle.year) {
      const updatedVehicles = vehicles.map(vehicle => 
        vehicle.id === editingVehicle.id 
          ? {
              ...vehicle,
              ...newVehicle,
              features: newVehicle.features.length > 0 ? newVehicle.features.split(',').map(item => item.trim()) : []
            }
          : vehicle
      )
      setVehicles(updatedVehicles)
      setNewVehicle({
        type: '',
        model: '',
        year: '',
        licensePlate: '',
        features: '',
        description: ''
      })
      setEditingVehicle(null)
      setShowAddVehicleForm(false)
      alert('Vehicle updated successfully!')
    } else {
      alert('Please fill in all required fields (Type, Model, Year)')
    }
  }

  const handleDeleteVehicle = (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      setVehicles(vehicles.filter(vehicle => vehicle.id !== vehicleId))
      alert('Vehicle deleted successfully!')
    }
  }

  const handleCancelVehicleForm = () => {
    setNewVehicle({
      type: '',
      model: '',
      year: '',
      licensePlate: '',
      features: '',
      description: ''
    })
    setEditingVehicle(null)
    setShowAddVehicleForm(false)
  }

  // Show loading state
  if (loading) {
    return (
      <div className="driver-profile-page">
        <div className="driver-profile-container">
          <div className="loading-state">
            <h2>Loading your profile...</h2>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="driver-profile-page">
      <div className="driver-profile-container">
        {/* Logout Button */}
        <div className="driver-profile-back">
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
        <div className="driver-profile-header">
          <div className="driver-avatar">
            <div className="driver-avatar-circle">
              {profileData.businessName.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="driver-profile-info">
            <h1>{profileData.businessName}</h1>
            <p className="driver-email">{profileData.email}</p>
            <div className="driver-badges">
              <span className="driver-category">{profileData.category}</span>
              <span className="driver-rating">⭐ {profileData.rating}</span>
              <span className="driver-status">{profileData.status}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="driver-tab-navigation">
          <button 
            className={`driver-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button 
            className={`driver-tab-btn ${activeTab === 'rides' ? 'active' : ''}`}
            onClick={() => setActiveTab('rides')}
          >
            Rides
          </button>
          <button 
            className={`driver-tab-btn ${activeTab === 'vehicle' ? 'active' : ''}`}
            onClick={() => setActiveTab('vehicle')}
          >
            Vehicle
          </button>
          <button 
            className={`driver-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="driver-tab-content">
          {activeTab === 'profile' && (
            <div className="driver-profile-section">
              <div className="driver-section-header">
                <h2>Driver Profile Information</h2>
                {!isEditing && (
                  <button className="driver-edit-btn" onClick={handleEdit}>
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="driver-edit-form">
                  <div className="driver-form-group">
                    <label>Business Name (Cannot be changed)</label>
                    <input
                      type="text"
                      name="businessName"
                      value={editData.businessName}
                      disabled
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Email (Cannot be changed)</label>
                    <input
                      type="email"
                      name="email"
                      value={editData.email}
                      disabled
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={editData.address}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Enter business address"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Bio</label>
                    <textarea
                      name="bio"
                      value={editData.bio}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Describe your driving experience..."
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>License Number</label>
                    <input
                      type="text"
                      name="licenseNumber"
                      value={editData.licenseNumber}
                      onChange={handleInputChange}
                      placeholder="Enter license number"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Languages (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.languages.join(', ')}
                      onChange={(e) => handleArrayChange('languages', e.target.value)}
                      placeholder="English, Sinhala, Tamil"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Service Areas (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.serviceAreas.join(', ')}
                      onChange={(e) => handleArrayChange('serviceAreas', e.target.value)}
                      placeholder="Colombo, Kandy, Galle, Negombo"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Experience</label>
                    <input
                      type="text"
                      name="experience"
                      value={editData.experience}
                      onChange={handleInputChange}
                      placeholder="e.g., 5+ years"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Hourly Rate</label>
                    <input
                      type="text"
                      name="hourlyRate"
                      value={editData.hourlyRate}
                      onChange={handleInputChange}
                      placeholder="e.g., $12"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Daily Rate</label>
                    <input
                      type="text"
                      name="dailyRate"
                      value={editData.dailyRate}
                      onChange={handleInputChange}
                      placeholder="e.g., $60"
                    />
                  </div>
                  <div className="driver-form-actions">
                    <button className="driver-btn driver-btn-primary" onClick={handleSave}>
                      Save Changes
                    </button>
                    <button className="driver-btn driver-btn-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="driver-profile-details">
                  <div className="driver-detail-item">
                    <span className="driver-label">Business Name:</span>
                    <span className="driver-value">{profileData.businessName}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Email:</span>
                    <span className="driver-value">{profileData.email}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Phone:</span>
                    <span className="driver-value">{profileData.phone}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Address:</span>
                    <span className="driver-value">{profileData.address}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Bio:</span>
                    <span className="driver-value">{profileData.bio}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">License Number:</span>
                    <span className="driver-value">{profileData.licenseNumber}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Languages:</span>
                    <span className="driver-value">{profileData.languages.join(', ')}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Service Areas:</span>
                    <span className="driver-value">{profileData.serviceAreas.join(', ')}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Experience:</span>
                    <span className="driver-value">{profileData.experience}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Rating:</span>
                    <span className="driver-value">⭐ {profileData.rating}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Total Rides:</span>
                    <span className="driver-value">{profileData.totalRides}</span>
                  </div>
                  <div className="driver-detail-item">
                    <span className="driver-label">Rates:</span>
                    <span className="driver-value">{profileData.hourlyRate}/hour, {profileData.dailyRate}/day</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'rides' && (
            <div className="driver-rides-section">
              <h2>Ride Management</h2>
              
              {/* Ride Statistics */}
              <div className="driver-stats-grid">
                <div className="driver-stat-card">
                  <h3>Total Rides</h3>
                  <div className="driver-stat-value">{rides.length}</div>
                </div>
                <div className="driver-stat-card">
                  <h3>Active Rides</h3>
                  <div className="driver-stat-value">{rides.filter(ride => ride.status === 'Confirmed' || ride.status === 'Pending').length}</div>
                </div>
                <div className="driver-stat-card">
                  <h3>Completed Rides</h3>
                  <div className="driver-stat-value">{rides.filter(ride => ride.status === 'Completed').length}</div>
                </div>
                <div className="driver-stat-card">
                  <h3>Rating</h3>
                  <div className="driver-stat-value">⭐ {profileData.rating || 0}</div>
                </div>
              </div>

              {/* Rides Content */}
              {rides.length > 0 ? (
                <div className="rides-sections">
                  <div className="recent-rides">
                    <h3>All Rides</h3>
                    <div className="rides-list">
                      {rides.map(ride => (
                        <div key={ride.id} className="ride-item">
                          <div className="ride-info">
                            <h4>{ride.customer}</h4>
                            <p>{ride.destination} - {ride.duration} ({ride.date})</p>
                            <span className={`status ${ride.status.toLowerCase()}`}>{ride.status}</span>
                          </div>
                          <div className="ride-amount">{ride.amount}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 20px', 
                  backgroundColor: '#f8f9fa', 
                  borderRadius: '12px',
                  border: '2px dashed #f5f5dc',
                  marginTop: '30px'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '20px', color: '#f5f5dc' }}>🚗</div>
                  <h3 style={{ color: '#495057', marginBottom: '15px' }}>No Rides Yet</h3>
                  <p style={{ color: '#6c757d', fontSize: '16px', lineHeight: '1.6', maxWidth: '500px', margin: '0 auto' }}>
                    <strong>Rides will appear here once customers start booking your driving services.</strong><br/><br/>
                    Make sure to:
                  </p>
                  <ul style={{ 
                    color: '#6c757d', 
                    fontSize: '14px', 
                    textAlign: 'left', 
                    maxWidth: '400px', 
                    margin: '20px auto 0',
                    lineHeight: '1.8'
                  }}>
                    <li>Complete your driver profile information</li>
                    <li>Add your vehicle details and pricing</li>
                    <li>Set your availability status to "Active"</li>
                    <li>Share your services with potential customers</li>
                  </ul>
                  <div style={{ 
                    marginTop: '30px', 
                    padding: '15px', 
                    backgroundColor: '#f5f5dc', 
                    borderRadius: '8px',
                    color: '#495057'
                  }}>
                    <strong>💡 Tip:</strong> The more complete your profile, the more likely customers are to book rides with you!
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'vehicle' && (
            <div className="driver-vehicle-section">
              <div className="driver-section-header">
                <h2>Vehicle Management</h2>
                <button 
                  className="driver-btn driver-btn-primary" 
                  onClick={() => setShowAddVehicleForm(true)}
                >
                  Add New Vehicle
                </button>
              </div>

              {/* Add/Edit Vehicle Form */}
              {showAddVehicleForm && (
                <div className="driver-edit-form" style={{ marginBottom: '30px', border: '2px solid #f5f5dc', borderRadius: '12px', padding: '20px' }}>
                  <h3>{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
                  <div className="driver-form-group">
                    <label>Vehicle Type *</label>
                    <input
                      type="text"
                      value={newVehicle.type}
                      onChange={(e) => setNewVehicle({...newVehicle, type: e.target.value})}
                      placeholder="e.g., Sedan, SUV, Van"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Model *</label>
                    <input
                      type="text"
                      value={newVehicle.model}
                      onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})}
                      placeholder="e.g., Toyota Camry, Honda CR-V"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Year *</label>
                    <input
                      type="number"
                      value={newVehicle.year}
                      onChange={(e) => setNewVehicle({...newVehicle, year: e.target.value})}
                      placeholder="e.g., 2020"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>License Plate</label>
                    <input
                      type="text"
                      value={newVehicle.licensePlate}
                      onChange={(e) => setNewVehicle({...newVehicle, licensePlate: e.target.value})}
                      placeholder="e.g., ABC-1234"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Vehicle Features (comma-separated)</label>
                    <input
                      type="text"
                      value={newVehicle.features}
                      onChange={(e) => setNewVehicle({...newVehicle, features: e.target.value})}
                      placeholder="e.g., AC, GPS, Bluetooth, Leather Seats"
                    />
                  </div>
                  <div className="driver-form-group">
                    <label>Description</label>
                    <textarea
                      value={newVehicle.description}
                      onChange={(e) => setNewVehicle({...newVehicle, description: e.target.value})}
                      rows="3"
                      placeholder="Describe the vehicle condition and features..."
                    />
                  </div>
                  <div className="driver-form-actions">
                    <button 
                      className="driver-btn driver-btn-primary" 
                      onClick={editingVehicle ? handleUpdateVehicle : handleAddVehicle}
                    >
                      {editingVehicle ? 'Update Vehicle' : 'Add Vehicle'}
                    </button>
                    <button 
                      className="driver-btn driver-btn-secondary" 
                      onClick={handleCancelVehicleForm}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Vehicles Grid */}
              {vehicles.length > 0 ? (
                <div className="vehicle-info-card">
                  <h3>Your Vehicles</h3>
                  <div style={{ display: 'grid', gap: '20px', marginTop: '20px' }}>
                    {vehicles.map(vehicle => (
                      <div key={vehicle.id} style={{ 
                        border: '1px solid #e9ecef', 
                        borderRadius: '8px', 
                        padding: '20px',
                        backgroundColor: '#f8f9fa'
                      }}>
                        <h4 style={{ margin: '0 0 15px', color: '#f5f5dc' }}>{vehicle.type} - {vehicle.model} ({vehicle.year})</h4>
                        <div className="vehicle-details">
                          <div className="vehicle-detail">
                            <span className="vehicle-detail-label">Type:</span>
                            <span className="vehicle-detail-value">{vehicle.type}</span>
                          </div>
                          <div className="vehicle-detail">
                            <span className="vehicle-detail-label">Model:</span>
                            <span className="vehicle-detail-value">{vehicle.model}</span>
                          </div>
                          <div className="vehicle-detail">
                            <span className="vehicle-detail-label">Year:</span>
                            <span className="vehicle-detail-value">{vehicle.year}</span>
                          </div>
                          {vehicle.licensePlate && (
                            <div className="vehicle-detail">
                              <span className="vehicle-detail-label">License Plate:</span>
                              <span className="vehicle-detail-value">{vehicle.licensePlate}</span>
                            </div>
                          )}
                        </div>
                        {vehicle.description && (
                          <div style={{ marginTop: '10px' }}>
                            <p><strong>Description:</strong> {vehicle.description}</p>
                          </div>
                        )}
                        {vehicle.features && vehicle.features.length > 0 && (
                          <div style={{ marginTop: '10px' }}>
                            <p><strong>Features:</strong> {vehicle.features.join(', ')}</p>
                          </div>
                        )}
                        <div className="vehicle-actions" style={{ marginTop: '15px' }}>
                          <button 
                            className="driver-btn driver-btn-primary" 
                            onClick={() => handleEditVehicle(vehicle)}
                          >
                            Edit
                          </button>
                          <button 
                            className="driver-btn driver-btn-secondary" 
                            onClick={() => handleDeleteVehicle(vehicle.id)}
                            style={{ backgroundColor: '#dc3545', marginLeft: '8px' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                  <h3>No vehicles added yet</h3>
                  <p>Click "Add New Vehicle" to start adding your vehicles</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="driver-settings-section">
              <h2>Driver Settings</h2>
              <div className="driver-settings-list">
                <div className="driver-setting-item">
                  <div className="driver-setting-info">
                    <h3>Ride Notifications</h3>
                    <p>Receive notifications about new ride requests</p>
                  </div>
                  <label className="driver-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="driver-slider"></span>
                  </label>
                </div>
                <div className="driver-setting-item">
                  <div className="driver-setting-info">
                    <h3>Availability Status</h3>
                    <p>Show your availability to customers</p>
                  </div>
                  <label className="driver-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="driver-slider"></span>
                  </label>
                </div>
                <div className="driver-setting-item">
                  <div className="driver-setting-info">
                    <h3>Location Sharing</h3>
                    <p>Share your location with customers during rides</p>
                  </div>
                  <label className="driver-toggle">
                    <input type="checkbox" />
                    <span className="driver-slider"></span>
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

export default ProfileDriver