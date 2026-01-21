import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProfileRestaurant.css'

function ProfileRestaurant() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState({
    businessName: 'Spice Garden Restaurant',
    email: 'restaurant@taprobane.com',
    phone: '+94 11 987 6543',
    address: '321 Galle Road, Colombo 03, Sri Lanka',
    bio: 'Authentic Sri Lankan cuisine with a modern twist. We serve traditional dishes made with fresh local ingredients and family recipes passed down through generations.',
    category: 'Restaurant',
    cuisine: 'Sri Lankan',
    priceRange: '$$',
    rating: 4.7,
    totalOrders: 890,
    specialties: ['Rice & Curry', 'Kottu', 'Hoppers', 'String Hoppers'],
    features: ['Dine-in', 'Takeaway', 'Delivery', 'Catering'],
    operatingHours: '10:00 AM - 10:00 PM',
    deliveryRadius: '5 km',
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
        if (parsedUserInfo.type === 'service-provider' && parsedUserInfo.user && parsedUserInfo.category === 'Restaurant') {
          const user = parsedUserInfo.user
          // Keep original design but use actual user data for name, email, phone
          const formattedData = {
            businessName: user.name || 'Spice Garden Restaurant',
            email: user.gmail || 'restaurant@taprobane.com',
            phone: user.phoneNumber || '+94 11 987 6543',
            address: user.location || '321 Galle Road, Colombo 03, Sri Lanka',
            bio: 'Authentic Sri Lankan cuisine with a modern twist. We serve traditional dishes made with fresh local ingredients and family recipes passed down through generations.',
            category: 'Restaurant',
            cuisine: 'Sri Lankan',
            priceRange: '$$',
            rating: 4.7,
            totalOrders: 890,
            specialties: ['Rice & Curry', 'Kottu', 'Hoppers', 'String Hoppers'],
            features: ['Dine-in', 'Takeaway', 'Delivery', 'Catering'],
            operatingHours: '10:00 AM - 10:00 PM',
            deliveryRadius: '5 km',
            joinDate: '2024-01-01',
            status: 'Active',
            _id: user._id
          }
          setProfileData(formattedData)
          setEditData(formattedData)
        } else {
          alert('Please log in as a Restaurant to access this page.')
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
    navigate('/')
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

  const recentOrders = [
    { id: 1, customer: 'John Smith', items: 'Rice & Curry, Kottu', total: '$15.50', date: '2024-01-15', status: 'Completed' },
    { id: 2, customer: 'Sarah Johnson', items: 'Hoppers, String Hoppers', total: '$12.00', date: '2024-01-12', status: 'Completed' },
    { id: 3, customer: 'Mike Wilson', items: 'Catering for 20 people', total: '$180.00', date: '2024-01-10', status: 'Completed' }
  ]

  const upcomingOrders = [
    { id: 1, customer: 'Alice Brown', items: 'Rice & Curry, Kottu', total: '$18.50', date: '2024-02-20', status: 'Confirmed' },
    { id: 2, customer: 'Bob Davis', items: 'Hoppers, String Hoppers', total: '$14.00', date: '2024-02-25', status: 'Pending' }
  ]

  const menuItems = [
    { name: 'Rice & Curry', price: '$8.50', category: 'Main Course', available: true },
    { name: 'Kottu', price: '$7.00', category: 'Main Course', available: true },
    { name: 'Hoppers', price: '$3.00', category: 'Breakfast', available: true },
    { name: 'String Hoppers', price: '$4.00', category: 'Breakfast', available: false },
    { name: 'Lamprais', price: '$12.00', category: 'Special', available: true }
  ]

  const restaurantStats = [
    { label: 'Total Orders', value: profileData.totalOrders },
    { label: 'Rating', value: `⭐ ${profileData.rating}` },
    { label: 'Price Range', value: profileData.priceRange },
    { label: 'Cuisine', value: profileData.cuisine }
  ]

  // Show loading state
  if (loading) {
    return (
      <div className="restaurant-profile-page">
        <div className="restaurant-profile-container">
          <div className="loading-state">
            <h2>Loading your profile...</h2>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="restaurant-profile-page">
      <div className="restaurant-profile-container">
        {/* Logout Button */}
        <div className="restaurant-profile-back">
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
        <div className="restaurant-profile-header">
          <div className="restaurant-avatar">
            <div className="restaurant-avatar-circle">
              {profileData.businessName.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="restaurant-profile-info">
            <h1>{profileData.businessName}</h1>
            <p className="restaurant-email">{profileData.email}</p>
            <div className="restaurant-badges">
              <span className="restaurant-category">{profileData.category}</span>
              <span className="restaurant-rating">⭐ {profileData.rating}</span>
              <span className="restaurant-price">{profileData.priceRange}</span>
              <span className="restaurant-status">{profileData.status}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="restaurant-tab-navigation">
          <button 
            className={`restaurant-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button 
            className={`restaurant-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
          <button 
            className={`restaurant-tab-btn ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            Menu
          </button>
          <button 
            className={`restaurant-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="restaurant-tab-content">
          {activeTab === 'profile' && (
            <div className="restaurant-profile-section">
              <div className="restaurant-section-header">
                <h2>Restaurant Profile Information</h2>
                {!isEditing && (
                  <button className="restaurant-edit-btn" onClick={handleEdit}>
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="restaurant-edit-form">
                  <div className="restaurant-form-group">
                    <label>Restaurant Name (Cannot be changed)</label>
                    <input
                      type="text"
                      name="businessName"
                      value={editData.businessName}
                      disabled
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Email (Cannot be changed)</label>
                    <input
                      type="email"
                      name="email"
                      value={editData.email}
                      disabled
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={editData.address}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Enter restaurant address"
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Bio</label>
                    <textarea
                      name="bio"
                      value={editData.bio}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Describe your restaurant..."
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Cuisine Type</label>
                    <input
                      type="text"
                      name="cuisine"
                      value={editData.cuisine}
                      onChange={handleInputChange}
                      placeholder="e.g., Sri Lankan, Indian, Chinese"
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Price Range</label>
                    <select
                      name="priceRange"
                      value={editData.priceRange}
                      onChange={handleInputChange}
                    >
                      <option value="$">$ (Budget)</option>
                      <option value="$$">$$ (Moderate)</option>
                      <option value="$$$">$$$ (Expensive)</option>
                      <option value="$$$$">$$$$ (Very Expensive)</option>
                    </select>
                  </div>
                  <div className="restaurant-form-group">
                    <label>Specialties (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.specialties.join(', ')}
                      onChange={(e) => handleArrayChange('specialties', e.target.value)}
                      placeholder="Rice & Curry, Kottu, Hoppers"
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Features (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.features.join(', ')}
                      onChange={(e) => handleArrayChange('features', e.target.value)}
                      placeholder="Dine-in, Takeaway, Delivery, Catering"
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Operating Hours</label>
                    <input
                      type="text"
                      name="operatingHours"
                      value={editData.operatingHours}
                      onChange={handleInputChange}
                      placeholder="e.g., 10:00 AM - 10:00 PM"
                    />
                  </div>
                  <div className="restaurant-form-group">
                    <label>Delivery Radius</label>
                    <input
                      type="text"
                      name="deliveryRadius"
                      value={editData.deliveryRadius}
                      onChange={handleInputChange}
                      placeholder="e.g., 5 km"
                    />
                  </div>
                  <div className="restaurant-form-actions">
                    <button className="restaurant-btn restaurant-btn-primary" onClick={handleSave}>
                      Save Changes
                    </button>
                    <button className="restaurant-btn restaurant-btn-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="restaurant-profile-details">
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Restaurant Name:</span>
                    <span className="restaurant-value">{profileData.businessName}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Email:</span>
                    <span className="restaurant-value">{profileData.email}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Phone:</span>
                    <span className="restaurant-value">{profileData.phone}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Address:</span>
                    <span className="restaurant-value">{profileData.address}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Bio:</span>
                    <span className="restaurant-value">{profileData.bio}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Cuisine:</span>
                    <span className="restaurant-value">{profileData.cuisine}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Price Range:</span>
                    <span className="restaurant-value">{profileData.priceRange}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Rating:</span>
                    <span className="restaurant-value">⭐ {profileData.rating}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Total Orders:</span>
                    <span className="restaurant-value">{profileData.totalOrders}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Specialties:</span>
                    <span className="restaurant-value">{profileData.specialties.join(', ')}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Features:</span>
                    <span className="restaurant-value">{profileData.features.join(', ')}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Operating Hours:</span>
                    <span className="restaurant-value">{profileData.operatingHours}</span>
                  </div>
                  <div className="restaurant-detail-item">
                    <span className="restaurant-label">Delivery Radius:</span>
                    <span className="restaurant-value">{profileData.deliveryRadius}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="restaurant-orders-section">
              <h2>Order Management</h2>
              
              <div className="restaurant-stats-grid">
                {restaurantStats.map((stat, index) => (
                  <div key={index} className="restaurant-stat-card">
                    <h3>{stat.label}</h3>
                    <div className="restaurant-stat-value">{stat.value}</div>
                  </div>
                ))}
              </div>

              <div className="orders-sections">
                <div className="recent-orders">
                  <h3>Recent Orders</h3>
                  <div className="orders-list">
                    {recentOrders.map(order => (
                      <div key={order.id} className="order-item">
                        <div className="order-info">
                          <h4>{order.customer}</h4>
                          <p>{order.items}</p>
                          <span className={`status ${order.status.toLowerCase()}`}>{order.status}</span>
                        </div>
                        <div className="order-total">{order.total}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="upcoming-orders">
                  <h3>Upcoming Orders</h3>
                  <div className="orders-list">
                    {upcomingOrders.map(order => (
                      <div key={order.id} className="order-item">
                        <div className="order-info">
                          <h4>{order.customer}</h4>
                          <p>{order.items}</p>
                          <span className={`status ${order.status.toLowerCase()}`}>{order.status}</span>
                        </div>
                        <div className="order-actions">
                          <button className="restaurant-btn restaurant-btn-primary">View Details</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <div className="restaurant-menu-section">
              <h2>Menu Management</h2>
              
              <div className="menu-header">
                <h3>Current Menu Items</h3>
                <button className="restaurant-btn restaurant-btn-primary">Add New Item</button>
              </div>

              <div className="menu-items-grid">
                {menuItems.map((item, index) => (
                  <div key={index} className="menu-item-card">
                    <div className="menu-item-header">
                      <h4>{item.name}</h4>
                      <span className={`availability ${item.available ? 'available' : 'unavailable'}`}>
                        {item.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <div className="menu-item-details">
                      <p className="menu-item-category">{item.category}</p>
                      <p className="menu-item-price">{item.price}</p>
                    </div>
                    <div className="menu-item-actions">
                      <button className="restaurant-btn restaurant-btn-secondary">Edit</button>
                      <button className="restaurant-btn restaurant-btn-primary">Toggle Availability</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="restaurant-settings-section">
              <h2>Restaurant Settings</h2>
              <div className="restaurant-settings-list">
                <div className="restaurant-setting-item">
                  <div className="restaurant-setting-info">
                    <h3>Order Notifications</h3>
                    <p>Receive notifications about new orders</p>
                  </div>
                  <label className="restaurant-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="restaurant-slider"></span>
                  </label>
                </div>
                <div className="restaurant-setting-item">
                  <div className="restaurant-setting-info">
                    <h3>Availability Status</h3>
                    <p>Show your restaurant availability to customers</p>
                  </div>
                  <label className="restaurant-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="restaurant-slider"></span>
                  </label>
                </div>
                <div className="restaurant-setting-item">
                  <div className="restaurant-setting-info">
                    <h3>Delivery Service</h3>
                    <p>Enable delivery service for customers</p>
                  </div>
                  <label className="restaurant-toggle">
                    <input type="checkbox" />
                    <span className="restaurant-slider"></span>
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

export default ProfileRestaurant
