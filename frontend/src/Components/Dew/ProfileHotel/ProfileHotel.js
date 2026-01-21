import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ProfileHotel.css'

function ProfileHotel() {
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
    category: 'Hotel',
    starRating: 0,
    roomTypes: [],
    amenities: [],
    checkInTime: '14:00',
    checkOutTime: '12:00',
    totalRooms: 0,
    occupancyRate: 0,
    joinDate: '',
    status: 'Active'
  })
  const [rooms, setRooms] = useState([])
  const [showAddRoomForm, setShowAddRoomForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [newRoom, setNewRoom] = useState({
    type: '',
    total: 0,
    available: 0,
    price: '',
    description: '',
    amenities: []
  })
  const [editData, setEditData] = useState({ ...profileData })

  // Load service provider data from localStorage on component mount
  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo)
        if (parsedUserInfo.type === 'service-provider' && parsedUserInfo.user && parsedUserInfo.category === 'Hotel') {
          const user = parsedUserInfo.user
          // Use only basic user data from signup, let SP add other details manually
          const formattedData = {
            businessName: user.name || '',
            email: user.gmail || '',
            phone: user.phoneNumber || '',
            address: user.location || '',
            bio: '',
            category: 'Hotel',
            starRating: 0,
            roomTypes: [],
            amenities: [],
            checkInTime: '14:00',
            checkOutTime: '12:00',
            totalRooms: 0,
            occupancyRate: 0,
            joinDate: new Date().toISOString().split('T')[0],
            status: 'Active',
            _id: user._id
          }
          setProfileData(formattedData)
          setEditData(formattedData)
        } else {
          alert('Please log in as a Hotel to access this page.')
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

  // Bookings will be populated when customers actually make bookings
  const [bookings, setBookings] = useState([])

  // Room management functions
  const handleAddRoom = () => {
    if (newRoom.type && newRoom.total > 0 && newRoom.price) {
      const roomToAdd = {
        id: Date.now(),
        ...newRoom,
        amenities: newRoom.amenities.length > 0 ? newRoom.amenities.split(',').map(item => item.trim()) : []
      }
      setRooms([...rooms, roomToAdd])
      setNewRoom({
        type: '',
        total: 0,
        available: 0,
        price: '',
        description: '',
        amenities: []
      })
      setShowAddRoomForm(false)
      alert('Room added successfully!')
    } else {
      alert('Please fill in all required fields (Type, Total Rooms, Price)')
    }
  }

  const handleEditRoom = (room) => {
    setEditingRoom(room)
    setNewRoom({
      type: room.type,
      total: room.total,
      available: room.available,
      price: room.price,
      description: room.description || '',
      amenities: Array.isArray(room.amenities) ? room.amenities.join(', ') : ''
    })
    setShowAddRoomForm(true)
  }

  const handleUpdateRoom = () => {
    if (newRoom.type && newRoom.total > 0 && newRoom.price) {
      const updatedRooms = rooms.map(room => 
        room.id === editingRoom.id 
          ? {
              ...room,
              ...newRoom,
              amenities: newRoom.amenities.length > 0 ? newRoom.amenities.split(',').map(item => item.trim()) : []
            }
          : room
      )
      setRooms(updatedRooms)
      setNewRoom({
        type: '',
        total: 0,
        available: 0,
        price: '',
        description: '',
        amenities: []
      })
      setEditingRoom(null)
      setShowAddRoomForm(false)
      alert('Room updated successfully!')
    } else {
      alert('Please fill in all required fields (Type, Total Rooms, Price)')
    }
  }

  const handleDeleteRoom = (roomId) => {
    if (window.confirm('Are you sure you want to delete this room type?')) {
      setRooms(rooms.filter(room => room.id !== roomId))
      alert('Room deleted successfully!')
    }
  }

  const handleCancelRoomForm = () => {
    setNewRoom({
      type: '',
      total: 0,
      available: 0,
      price: '',
      description: '',
      amenities: []
    })
    setEditingRoom(null)
    setShowAddRoomForm(false)
  }

  return (
    <div className="hotel-profile-page">
      <div className="hotel-profile-container">
        {/* Logout Button */}
        <div className="hotel-profile-back">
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
        <div className="hotel-profile-header">
          <div className="hotel-avatar">
            <div className="hotel-avatar-circle">
              {profileData.businessName.charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="hotel-profile-info">
            <h1>{profileData.businessName}</h1>
            <p className="hotel-email">{profileData.email}</p>
            <div className="hotel-badges">
              <span className="hotel-category">{profileData.category}</span>
              <span className="hotel-rating">⭐ {profileData.starRating} Star</span>
              <span className="hotel-status">{profileData.status}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="hotel-tab-navigation">
          <button 
            className={`hotel-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
          <button 
            className={`hotel-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            Bookings
          </button>
          <button 
            className={`hotel-tab-btn ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Rooms
          </button>
          <button 
            className={`hotel-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="hotel-tab-content">
          {activeTab === 'profile' && (
            <div className="hotel-profile-section">
              <div className="hotel-section-header">
                <h2>Hotel Profile Information</h2>
                {!isEditing && (
                  <button className="hotel-edit-btn" onClick={handleEdit}>
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="hotel-edit-form">
                  <div className="hotel-form-group">
                    <label>Hotel Name (Cannot be changed)</label>
                    <input
                      type="text"
                      name="businessName"
                      value={editData.businessName}
                      disabled
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Email (Cannot be changed)</label>
                    <input
                      type="email"
                      name="email"
                      value={editData.email}
                      disabled
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Address</label>
                    <textarea
                      name="address"
                      value={editData.address}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Enter hotel address"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Bio</label>
                    <textarea
                      name="bio"
                      value={editData.bio}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Describe your hotel..."
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Star Rating</label>
                    <select
                      name="starRating"
                      value={editData.starRating}
                      onChange={handleInputChange}
                    >
                      <option value={1}>1 Star</option>
                      <option value={2}>2 Stars</option>
                      <option value={3}>3 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={5}>5 Stars</option>
                    </select>
                  </div>
                  <div className="hotel-form-group">
                    <label>Room Types (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.roomTypes.join(', ')}
                      onChange={(e) => handleArrayChange('roomTypes', e.target.value)}
                      placeholder="Deluxe, Suite, Presidential"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Amenities (comma-separated)</label>
                    <input
                      type="text"
                      value={editData.amenities.join(', ')}
                      onChange={(e) => handleArrayChange('amenities', e.target.value)}
                      placeholder="Pool, Spa, Restaurant, Gym, WiFi, Parking"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Check-in Time</label>
                    <input
                      type="time"
                      name="checkInTime"
                      value={editData.checkInTime}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Check-out Time</label>
                    <input
                      type="time"
                      name="checkOutTime"
                      value={editData.checkOutTime}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="hotel-form-actions">
                    <button className="hotel-btn hotel-btn-primary" onClick={handleSave}>
                      Save Changes
                    </button>
                    <button className="hotel-btn hotel-btn-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="hotel-profile-details">
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Hotel Name:</span>
                    <span className="hotel-value">{profileData.businessName}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Email:</span>
                    <span className="hotel-value">{profileData.email}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Phone:</span>
                    <span className="hotel-value">{profileData.phone}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Address:</span>
                    <span className="hotel-value">{profileData.address}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Bio:</span>
                    <span className="hotel-value">{profileData.bio}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Star Rating:</span>
                    <span className="hotel-value">⭐ {profileData.starRating} Star</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Room Types:</span>
                    <span className="hotel-value">{profileData.roomTypes.join(', ')}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Amenities:</span>
                    <span className="hotel-value">{profileData.amenities.join(', ')}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Check-in/Check-out:</span>
                    <span className="hotel-value">{profileData.checkInTime} / {profileData.checkOutTime}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Total Rooms:</span>
                    <span className="hotel-value">{profileData.totalRooms}</span>
                  </div>
                  <div className="hotel-detail-item">
                    <span className="hotel-label">Occupancy Rate:</span>
                    <span className="hotel-value">{profileData.occupancyRate}%</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="hotel-bookings-section">
              <h2>Booking Management</h2>
              
              {/* Booking Statistics */}
              <div className="bookings-stats">
                <div className="stat-card">
                  <h3>Total Bookings</h3>
                  <div className="stat-value">{bookings.length}</div>
                </div>
                <div className="stat-card">
                  <h3>Active Bookings</h3>
                  <div className="stat-value">{bookings.filter(booking => booking.status === 'Confirmed' || booking.status === 'Pending').length}</div>
                </div>
                <div className="stat-card">
                  <h3>Completed Bookings</h3>
                  <div className="stat-value">{bookings.filter(booking => booking.status === 'Completed').length}</div>
                </div>
              </div>

              {/* Bookings Content */}
              {bookings.length > 0 ? (
                <div className="bookings-sections">
                  <div className="recent-bookings">
                    <h3>All Bookings</h3>
                    <div className="bookings-list">
                      {bookings.map(booking => (
                        <div key={booking.id} className="booking-item">
                          <div className="booking-info">
                            <h4>{booking.customer}</h4>
                            <p>{booking.roomType} - {booking.checkIn} to {booking.checkOut}</p>
                            <span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span>
                          </div>
                          <div className="booking-amount">{booking.amount}</div>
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
                  <div style={{ fontSize: '48px', marginBottom: '20px', color: '#f5f5dc' }}>📅</div>
                  <h3 style={{ color: '#495057', marginBottom: '15px' }}>No Bookings Yet</h3>
                  <p style={{ color: '#6c757d', fontSize: '16px', lineHeight: '1.6', maxWidth: '500px', margin: '0 auto' }}>
                    <strong>Bookings will appear here once customers start booking your rooms.</strong><br/><br/>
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
                    <li>Complete your hotel profile information</li>
                    <li>Add your room types and pricing</li>
                    <li>Set your availability status to "Active"</li>
                    <li>Share your hotel with potential customers</li>
                  </ul>
                  <div style={{ 
                    marginTop: '30px', 
                    padding: '15px', 
                    backgroundColor: '#f5f5dc', 
                    borderRadius: '8px',
                    color: '#495057'
                  }}>
                    <strong>💡 Tip:</strong> The more complete your profile, the more likely customers are to book with you!
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'rooms' && (
            <div className="hotel-rooms-section">
              <div className="hotel-section-header">
                <h2>Room Management</h2>
                <button 
                  className="hotel-btn hotel-btn-primary" 
                  onClick={() => setShowAddRoomForm(true)}
                >
                  Add New Room Type
                </button>
              </div>

              {/* Add/Edit Room Form */}
              {showAddRoomForm && (
                <div className="hotel-edit-form" style={{ marginBottom: '30px', border: '2px solid #f5f5dc', borderRadius: '12px', padding: '20px' }}>
                  <h3>{editingRoom ? 'Edit Room Type' : 'Add New Room Type'}</h3>
                  <div className="hotel-form-group">
                    <label>Room Type *</label>
                    <input
                      type="text"
                      value={newRoom.type}
                      onChange={(e) => setNewRoom({...newRoom, type: e.target.value})}
                      placeholder="e.g., Deluxe, Suite, Presidential"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Total Rooms *</label>
                    <input
                      type="number"
                      value={newRoom.total}
                      onChange={(e) => setNewRoom({...newRoom, total: parseInt(e.target.value) || 0})}
                      placeholder="Number of rooms"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Available Rooms</label>
                    <input
                      type="number"
                      value={newRoom.available}
                      onChange={(e) => setNewRoom({...newRoom, available: parseInt(e.target.value) || 0})}
                      placeholder="Currently available rooms"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Price per Night *</label>
                    <input
                      type="text"
                      value={newRoom.price}
                      onChange={(e) => setNewRoom({...newRoom, price: e.target.value})}
                      placeholder="e.g., $150/night, $300/night"
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Description</label>
                    <textarea
                      value={newRoom.description}
                      onChange={(e) => setNewRoom({...newRoom, description: e.target.value})}
                      rows="3"
                      placeholder="Describe the room features and amenities..."
                    />
                  </div>
                  <div className="hotel-form-group">
                    <label>Room Amenities (comma-separated)</label>
                    <input
                      type="text"
                      value={newRoom.amenities}
                      onChange={(e) => setNewRoom({...newRoom, amenities: e.target.value})}
                      placeholder="e.g., AC, WiFi, Mini Bar, Balcony"
                    />
                  </div>
                  <div className="hotel-form-actions">
                    <button 
                      className="hotel-btn hotel-btn-primary" 
                      onClick={editingRoom ? handleUpdateRoom : handleAddRoom}
                    >
                      {editingRoom ? 'Update Room' : 'Add Room'}
                    </button>
                    <button 
                      className="hotel-btn hotel-btn-secondary" 
                      onClick={handleCancelRoomForm}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Rooms Grid */}
              {rooms.length > 0 ? (
                <div className="rooms-grid">
                  {rooms.map(room => (
                    <div key={room.id} className="room-card">
                      <h3>{room.type} Rooms</h3>
                      <div className="room-stats">
                        <div className="room-stat">
                          <span className="room-stat-label">Total:</span>
                          <span className="room-stat-value">{room.total}</span>
                        </div>
                        <div className="room-stat">
                          <span className="room-stat-label">Available:</span>
                          <span className="room-stat-value">{room.available}</span>
                        </div>
                        <div className="room-stat">
                          <span className="room-stat-label">Price:</span>
                          <span className="room-stat-value">{room.price}</span>
                        </div>
                      </div>
                      {room.description && (
                        <div className="room-description">
                          <p><strong>Description:</strong> {room.description}</p>
                        </div>
                      )}
                      {room.amenities && room.amenities.length > 0 && (
                        <div className="room-amenities">
                          <p><strong>Amenities:</strong> {room.amenities.join(', ')}</p>
                        </div>
                      )}
                      <div className="room-actions">
                        <button 
                          className="hotel-btn hotel-btn-primary" 
                          onClick={() => handleEditRoom(room)}
                        >
                          Edit
                        </button>
                        <button 
                          className="hotel-btn hotel-btn-secondary" 
                          onClick={() => handleDeleteRoom(room.id)}
                          style={{ backgroundColor: '#dc3545', marginLeft: '8px' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                  <h3>No room types added yet</h3>
                  <p>Click "Add New Room Type" to start adding your hotel rooms</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="hotel-settings-section">
              <h2>Hotel Settings</h2>
              <div className="hotel-settings-list">
                <div className="hotel-setting-item">
                  <div className="hotel-setting-info">
                    <h3>Booking Notifications</h3>
                    <p>Receive notifications about new bookings</p>
                  </div>
                  <label className="hotel-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="hotel-slider"></span>
                  </label>
                </div>
                <div className="hotel-setting-item">
                  <div className="hotel-setting-info">
                    <h3>Availability Status</h3>
                    <p>Show your hotel availability to customers</p>
                  </div>
                  <label className="hotel-toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="hotel-slider"></span>
                  </label>
                </div>
                <div className="hotel-setting-item">
                  <div className="hotel-setting-info">
                    <h3>Email Reports</h3>
                    <p>Receive daily occupancy reports</p>
                  </div>
                  <label className="hotel-toggle">
                    <input type="checkbox" />
                    <span className="hotel-slider"></span>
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

export default ProfileHotel