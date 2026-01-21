import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProfileGuide.css'

function ProfileGuide() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState({
    businessName: '',
    email: '',
    phone: '',
    bio: '',
    category: 'Guide',
    languages: [],
    specialties: [],
    experience: '',
    rating: 0,
    totalTours: 0,
    joinDate: '',
    status: 'Active'
  })
  const [tours, setTours] = useState([])
  const [tourPackages, setTourPackages] = useState([])
  const [showAddPackageForm, setShowAddPackageForm] = useState(false)
  const [editingPackage, setEditingPackage] = useState(null)
  const [newPackage, setNewPackage] = useState({
    name: '',
    duration: '',
    price: '',
    description: '',
    locations: '',
    features: ''
  })
  const [editData, setEditData] = useState({ ...profileData })

  // Load service provider data from localStorage on component mount
  useEffect(() => {
    console.log('ProfileGuide: Component mounted, loading user data...') // Debug log
    const userInfo = localStorage.getItem('userInfo')
    console.log('ProfileGuide: Raw userInfo from localStorage:', userInfo) // Debug log
    
    if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo)
        console.log('ProfileGuide: Parsed userInfo:', parsedUserInfo) // Debug log
        console.log('ProfileGuide: User type:', parsedUserInfo.type) // Debug log
        console.log('ProfileGuide: User category:', parsedUserInfo.category) // Debug log
        
        if (parsedUserInfo.type === 'service-provider' && parsedUserInfo.user && parsedUserInfo.category === 'Guide') {
          const user = parsedUserInfo.user
          console.log('ProfileGuide: User data:', user) // Debug log
          
          // Use only basic user data from signup, let SP add other details manually
          const formattedData = {
            businessName: user.name || '',
            email: user.gmail || '',
            phone: user.phoneNumber || '',
            bio: '',
            category: 'Guide',
            languages: [],
            specialties: [],
            experience: '',
            rating: 0,
            totalTours: 0,
            joinDate: new Date().toISOString().split('T')[0],
            status: 'Active',
            _id: user._id
          }
          console.log('ProfileGuide: Formatted data:', formattedData) // Debug log
          setProfileData(formattedData)
          setEditData(formattedData)
          console.log('ProfileGuide: Profile data set successfully') // Debug log
        } else {
          // Not a guide or no user data, redirect to login
          console.log('ProfileGuide: User is not a Guide or missing data, redirecting to login') // Debug log
          alert('Please log in as a Guide to access this page.')
          navigate('/login')
        }
      } catch (error) {
        console.error('ProfileGuide: Error parsing user info:', error)
        navigate('/login')
      }
    } else {
      // No user info, redirect to login
      console.log('ProfileGuide: No user info found, redirecting to login') // Debug log
      alert('Please log in to access your profile.')
      navigate('/login')
    }
    setLoading(false)
    console.log('ProfileGuide: Loading complete') // Debug log
  }, [navigate])

  useEffect(() => {
    if (isEditing) {
      setEditData({ ...profileData })
    }
  }, [isEditing, profileData])

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    if (!editData._id) {
      alert('Error: User ID not found. Please log in again.')
      return
    }

    try {
      setLoading(true)
      
  // Update service provider data in backend
  const response = await fetch(`http://localhost:5000/service-providers/${editData._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editData.businessName,
          gmail: editData.email,
          phoneNumber: editData.phone,
          bio: editData.bio,
          languages: editData.languages,
          specialties: editData.specialties,
          experience: editData.experience
        })
      })

      if (response.ok) {
        // Update local state
        setProfileData({ ...editData })
        
        // Update localStorage
        const userInfo = JSON.parse(localStorage.getItem('userInfo'))
        userInfo.user = {
          ...userInfo.user,
          name: editData.businessName,
          gmail: editData.email,
          phoneNumber: editData.phone,
          bio: editData.bio,
          languages: editData.languages,
          specialties: editData.specialties,
          experience: editData.experience
        }
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        
        setIsEditing(false)
        alert('Profile updated successfully!')
      } else {
        const errorData = await response.text()
        throw new Error(errorData || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('userInfo')
    alert('Logged out successfully!')
    navigate('/login')
  }

  const handleCancel = () => {
    setEditData({ ...profileData })
    setIsEditing(false)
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

  // Tour package management functions
  const handleAddPackage = () => {
    if (newPackage.name && newPackage.duration && newPackage.price) {
      const packageToAdd = {
        id: Date.now(),
        ...newPackage,
        locations: newPackage.locations.length > 0 ? newPackage.locations.split(',').map(item => item.trim()) : [],
        features: newPackage.features.length > 0 ? newPackage.features.split(',').map(item => item.trim()) : []
      }
      setTourPackages([...tourPackages, packageToAdd])
      setNewPackage({
        name: '',
        duration: '',
        price: '',
        description: '',
        locations: '',
        features: ''
      })
      setShowAddPackageForm(false)
      alert('Tour package added successfully!')
    } else {
      alert('Please fill in all required fields (Name, Duration, Price)')
    }
  }

  const handleEditPackage = (pkg) => {
    setEditingPackage(pkg)
    setNewPackage({
      name: pkg.name,
      duration: pkg.duration,
      price: pkg.price,
      description: pkg.description || '',
      locations: Array.isArray(pkg.locations) ? pkg.locations.join(', ') : '',
      features: Array.isArray(pkg.features) ? pkg.features.join(', ') : ''
    })
    setShowAddPackageForm(true)
  }

  const handleUpdatePackage = () => {
    if (newPackage.name && newPackage.duration && newPackage.price) {
      const updatedPackages = tourPackages.map(pkg => 
        pkg.id === editingPackage.id 
          ? {
              ...pkg,
              ...newPackage,
              locations: newPackage.locations.length > 0 ? newPackage.locations.split(',').map(item => item.trim()) : [],
              features: newPackage.features.length > 0 ? newPackage.features.split(',').map(item => item.trim()) : []
            }
          : pkg
      )
      setTourPackages(updatedPackages)
      setNewPackage({
        name: '',
        duration: '',
        price: '',
        description: '',
        locations: '',
        features: ''
      })
      setEditingPackage(null)
      setShowAddPackageForm(false)
      alert('Tour package updated successfully!')
    } else {
      alert('Please fill in all required fields (Name, Duration, Price)')
    }
  }

  const handleDeletePackage = (packageId) => {
    if (window.confirm('Are you sure you want to delete this tour package?')) {
      setTourPackages(tourPackages.filter(pkg => pkg.id !== packageId))
      alert('Tour package deleted successfully!')
    }
  }

  const handleCancelPackageForm = () => {
    setNewPackage({
      name: '',
      duration: '',
      price: '',
      description: '',
      locations: '',
      features: ''
    })
    setEditingPackage(null)
    setShowAddPackageForm(false)
  }

  // Show loading state
  if (loading) {
    return (
      <div className="guide-profile-page">
        <div className="guide-profile-container">
          <div className="loading-state">
            <h2>Loading your profile...</h2>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="guide-profile-page">
      <div className="guide-profile-container">
        {/* Logout Button */}
        <div className="guide-profile-back">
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
        <div className="guide-profile-header">
          <div className="guide-avatar">
            <div className="guide-avatar-circle">
              {profileData.businessName.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="guide-profile-info">
            <h1>{profileData.businessName}</h1>
            <p className="guide-email">{profileData.email}</p>
            <div className="guide-badges">
              <span className="guide-category">{profileData.category}</span>
              <span className="guide-rating">⭐ {profileData.rating}</span>
              <span className="guide-status">{profileData.status}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="guide-tab-navigation">
          <button 
            className={`guide-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button 
            className={`guide-tab-btn ${activeTab === 'tours' ? 'active' : ''}`}
            onClick={() => setActiveTab('tours')}
          >
            Tours
          </button>
          <button 
            className={`guide-tab-btn ${activeTab === 'packages' ? 'active' : ''}`}
            onClick={() => setActiveTab('packages')}
          >
            Packages
          </button>
          <button 
            className={`guide-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="guide-tab-content">
          {activeTab === 'profile' && (
            <div className="guide-profile-section">
              <div className="guide-section-header">
                <h2>Guide Profile Information</h2>
                {!isEditing && (
                  <button className="guide-edit-btn" onClick={handleEdit}>
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="guide-edit-form">
                  <div className="guide-form-group">
                    <label>Business Name (Cannot be changed)</label>
                    <input
                      type="text"
                      name="businessName"
                      value={editData.businessName}
                      disabled
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Email (Cannot be changed)</label>
                    <input
                      type="email"
                      name="email"
                      value={editData.email}
                      disabled
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Bio</label>
                    <textarea
                      name="bio"
                      value={editData.bio}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Tell customers about your guiding experience..."
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Languages (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.languages.join(', ')}
                      onChange={(e) => handleArrayChange('languages', e.target.value)}
                      placeholder="English, Sinhala, Tamil"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Specialties (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.specialties.join(', ')}
                      onChange={(e) => handleArrayChange('specialties', e.target.value)}
                      placeholder="Cultural Tours, Historical Sites, Wildlife Safaris"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Experience</label>
                    <input
                      type="text"
                      name="experience"
                      value={editData.experience}
                      onChange={handleInputChange}
                      placeholder="e.g., 5+ years"
                    />
                  </div>
                  <div className="guide-form-actions">
                    <button className="guide-btn guide-btn-primary" onClick={handleSave}>
                      Save Changes
                    </button>
                    <button className="guide-btn guide-btn-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="guide-profile-details">
                  <div className="guide-detail-item">
                    <span className="guide-label">Business Name:</span>
                    <span className="guide-value">{profileData.businessName}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Email:</span>
                    <span className="guide-value">{profileData.email}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Phone:</span>
                    <span className="guide-value">{profileData.phone}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Bio:</span>
                    <span className="guide-value">{profileData.bio}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Languages:</span>
                    <span className="guide-value">{profileData.languages.join(', ')}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Specialties:</span>
                    <span className="guide-value">{profileData.specialties.join(', ')}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Experience:</span>
                    <span className="guide-value">{profileData.experience}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Rating:</span>
                    <span className="guide-value">⭐ {profileData.rating}</span>
                  </div>
                  <div className="guide-detail-item">
                    <span className="guide-label">Total Tours:</span>
                    <span className="guide-value">{profileData.totalTours}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tours' && (
            <div className="guide-tours-section">
              <h2>Tour Management</h2>
              
              {/* Tour Statistics */}
              <div className="tours-stats">
                <div className="stat-card">
                  <h3>Total Tours</h3>
                  <div className="stat-value">{tours.length}</div>
                </div>
                <div className="stat-card">
                  <h3>Active Tours</h3>
                  <div className="stat-value">{tours.filter(tour => tour.status === 'Confirmed' || tour.status === 'Pending').length}</div>
                </div>
                <div className="stat-card">
                  <h3>Completed Tours</h3>
                  <div className="stat-value">{tours.filter(tour => tour.status === 'Completed').length}</div>
                </div>
                <div className="stat-card">
                  <h3>Average Rating</h3>
                  <div className="stat-value">⭐ {profileData.rating || 0}</div>
                </div>
              </div>

              {/* Tours Content */}
              {tours.length > 0 ? (
                <div className="tours-sections">
                  <div className="recent-tours">
                    <h3>All Tours</h3>
                    <div className="tours-list">
                      {tours.map(tour => (
                        <div key={tour.id} className="tour-item">
                          <div className="tour-info">
                            <h4>{tour.customer}</h4>
                            <p>{tour.location} - {tour.date}</p>
                            <span className={`status ${tour.status.toLowerCase()}`}>{tour.status}</span>
                          </div>
                          <div className="tour-rating">⭐ {tour.rating}</div>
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
                  <div style={{ fontSize: '48px', marginBottom: '20px', color: '#f5f5dc' }}>🗺</div>
                  <h3 style={{ color: '#495057', marginBottom: '15px' }}>No Tours Yet</h3>
                  <p style={{ color: '#6c757d', fontSize: '16px', lineHeight: '1.6', maxWidth: '500px', margin: '0 auto' }}>
                    <strong>Tours will appear here once customers start booking your guide services.</strong><br/><br/>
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
                    <li>Complete your guide profile information</li>
                    <li>Add your tour packages and pricing</li>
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
                    <strong>💡 Tip:</strong> The more complete your profile and tour packages, the more likely customers are to book with you!
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'packages' && (
            <div className="guide-packages-section">
              <div className="guide-section-header">
                <h2>Tour Package Management</h2>
                <button 
                  className="guide-btn guide-btn-primary" 
                  onClick={() => setShowAddPackageForm(true)}
                >
                  Add New Package
                </button>
              </div>

              {/* Add/Edit Package Form */}
              {showAddPackageForm && (
                <div className="guide-edit-form" style={{ marginBottom: '30px', border: '2px solid #f5f5dc', borderRadius: '12px', padding: '20px' }}>
                  <h3>{editingPackage ? 'Edit Tour Package' : 'Add New Tour Package'}</h3>
                  <div className="guide-form-group">
                    <label>Package Name *</label>
                    <input
                      type="text"
                      value={newPackage.name}
                      onChange={(e) => setNewPackage({...newPackage, name: e.target.value})}
                      placeholder="e.g., Cultural Heritage Tour, Wildlife Safari"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Duration *</label>
                    <input
                      type="text"
                      value={newPackage.duration}
                      onChange={(e) => setNewPackage({...newPackage, duration: e.target.value})}
                      placeholder="e.g., 1 day, 3 days, Half day"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Price *</label>
                    <input
                      type="text"
                      value={newPackage.price}
                      onChange={(e) => setNewPackage({...newPackage, price: e.target.value})}
                      placeholder="e.g., $50, $150, $25/hour"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Locations (comma-separated)</label>
                    <input
                      type="text"
                      value={newPackage.locations}
                      onChange={(e) => setNewPackage({...newPackage, locations: e.target.value})}
                      placeholder="e.g., Sigiriya, Kandy, Temple of the Tooth"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Package Features (comma-separated)</label>
                    <input
                      type="text"
                      value={newPackage.features}
                      onChange={(e) => setNewPackage({...newPackage, features: e.target.value})}
                      placeholder="e.g., Transportation, Meals, Entry Fees, Photography"
                    />
                  </div>
                  <div className="guide-form-group">
                    <label>Description</label>
                    <textarea
                      value={newPackage.description}
                      onChange={(e) => setNewPackage({...newPackage, description: e.target.value})}
                      rows="4"
                      placeholder="Describe the tour package, what's included, highlights..."
                    />
                  </div>
                  <div className="guide-form-actions">
                    <button 
                      className="guide-btn guide-btn-primary" 
                      onClick={editingPackage ? handleUpdatePackage : handleAddPackage}
                    >
                      {editingPackage ? 'Update Package' : 'Add Package'}
                    </button>
                    <button 
                      className="guide-btn guide-btn-secondary" 
                      onClick={handleCancelPackageForm}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Packages Grid */}
              {tourPackages.length > 0 ? (
                <div style={{ display: 'grid', gap: '20px', marginTop: '20px' }}>
                  {tourPackages.map(pkg => (
                    <div key={pkg.id} style={{ 
                      border: '1px solid #e9ecef', 
                      borderRadius: '12px', 
                      padding: '20px',
                      backgroundColor: '#f8f9fa'
                    }}>
                      <h3 style={{ margin: '0 0 15px', color: '#f5f5dc' }}>{pkg.name}</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
                        <div>
                          <strong>Duration:</strong> {pkg.duration}
                        </div>
                        <div>
                          <strong>Price:</strong> {pkg.price}
                        </div>
                      </div>
                      {pkg.description && (
                        <div style={{ marginBottom: '15px' }}>
                          <p><strong>Description:</strong> {pkg.description}</p>
                        </div>
                      )}
                      {pkg.locations && pkg.locations.length > 0 && (
                        <div style={{ marginBottom: '10px' }}>
                          <p><strong>Locations:</strong> {pkg.locations.join(', ')}</p>
                        </div>
                      )}
                      {pkg.features && pkg.features.length > 0 && (
                        <div style={{ marginBottom: '15px' }}>
                          <p><strong>Features:</strong> {pkg.features.join(', ')}</p>
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                          className="guide-btn guide-btn-primary" 
                          onClick={() => handleEditPackage(pkg)}
                        >
                          Edit
                        </button>
                        <button 
                          className="guide-btn guide-btn-secondary" 
                          onClick={() => handleDeletePackage(pkg.id)}
                          style={{ backgroundColor: '#dc3545' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                  <h3>No tour packages added yet</h3>
                  <p>Click "Add New Package" to start creating your tour packages</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="guide-settings-section">
              <h2>Guide Settings</h2>
              <div className="guide-settings-list">
                <div className="guide-setting-item">
                  <div className="guide-setting-info">
                    <h3>Tour Notifications</h3>
                    <p>Receive notifications about new tour bookings</p>
                  </div>
                  <label className="guide-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="guide-slider"></span>
                  </label>
                </div>
                <div className="guide-setting-item">
                  <div className="guide-setting-info">
                    <h3>Availability Status</h3>
                    <p>Show your availability to customers</p>
                  </div>
                  <label className="guide-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="guide-slider"></span>
                  </label>
                </div>
                <div className="guide-setting-item">
                  <div className="guide-setting-info">
                    <h3>Email Updates</h3>
                    <p>Receive weekly performance reports</p>
                  </div>
                  <label className="guide-toggle">
                    <input type="checkbox" />
                    <span className="guide-slider"></span>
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

export default ProfileGuide