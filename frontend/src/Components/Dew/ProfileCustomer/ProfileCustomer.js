import React, { useState, useEffect } from 'react'
import './ProfileCustomer.css'
import { useNavigate } from 'react-router-dom'
import UnifiedNav from '../../UnifiedNav/UnifiedNav'


function ProfileCustomer() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState({
    name: '',
    gmail: '',
    phoneNumber: '',
    joinDate: '',
    totalBookings: 0,
    status: 'Active'
  })
  const [editData, setEditData] = useState({ ...profileData })
  const [loading, setLoading] = useState(true)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [buttonLoading, setButtonLoading] = useState(false)
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    privacy: false
  })

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo)
        if (parsedUserInfo.type === 'customer' && parsedUserInfo.user) {
          const user = parsedUserInfo.user
          const formattedData = {
            name: user.name || '',
            gmail: user.gmail || '',
            phoneNumber: user.phoneNumber || '',
            joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
            totalBookings: user.totalBookings || 0,
            status: 'Active',
            _id: user._id
          }
          setProfileData(formattedData)
          setEditData(formattedData)
        } else {
          alert('Please log in as a customer to access this page.')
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

  const [history] = useState([
    { id: 1, service: 'Hotel Booking', date: '2024-01-20', status: 'Completed', amount: '$150', icon: '🏨' },
    { id: 2, service: 'Car Rental', date: '2024-01-18', status: 'Completed', amount: '$80', icon: '🚗' },
    { id: 3, service: 'Tour Guide', date: '2024-01-15', status: 'Cancelled', amount: '$120', icon: '🗺️' },
    { id: 4, service: 'Restaurant Reservation', date: '2024-01-10', status: 'Completed', amount: '$60', icon: '🍽️' }
  ])

  const handleEdit = () => {
    setIsEditing(true)
    setEditData({ ...profileData })
  }

  const handleSave = async () => {
    if (!editData._id) {
      alert('Error: User ID not found. Please log in again.')
      return
    }

    try {
      setLoading(true)
      
      const response = await fetch(`http://localhost:5000/users/${editData._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editData.name,
          gmail: editData.gmail,
          phoneNumber: editData.phoneNumber
        })
      })

      if (response.ok) {
        setProfileData({ ...editData })
        
        const userInfo = JSON.parse(localStorage.getItem('userInfo'))
        userInfo.user = {
          ...userInfo.user,
          name: editData.name,
          gmail: editData.gmail,
          phoneNumber: editData.phoneNumber
        }
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        
        setIsEditing(false)
        setSaveSuccess(true)
        setTimeout(() => setSaveSuccess(false), 3000)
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

  const handleCancel = () => {
    setEditData({ ...profileData })
    setIsEditing(false)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setEditData(prev => ({ ...prev, [name]: value }))
  }

  const handleNotificationToggle = (type) => {
    setNotifications(prev => ({ ...prev, [type]: !prev[type] }))
  }

  const handleLogout = () => {
    localStorage.removeItem('userInfo')
    alert('Logged out successfully!')
    navigate('/')
  }

  const handleAddCard = () => {
    try {
      setButtonLoading(true)
      navigate('/addCard')
    } catch (error) {
      console.error('Error navigating to add card:', error)
      alert('Failed to navigate to add card page. Please try again.')
    } finally {
      setButtonLoading(false)
    }
  }

  const handleOpenCustomizePackage = async () => {
    try {
      setButtonLoading(true)
      
      // Try to find a package id from profileData or localStorage
      let pkgId = profileData?.customPackageId || null
      try {
        const userInfo = localStorage.getItem('userInfo')
        if (userInfo) {
          const parsed = JSON.parse(userInfo)
          pkgId = pkgId || parsed?.user?.customPackageId || parsed?.user?.latestCustomPackageId || null
        }
      } catch (e) {
        console.error('Error reading userInfo for package id', e)
      }

      if (pkgId) {
        navigate(`/customize-package/${pkgId}`)
        return
      }

      // Fallback: try to fetch latest custom package for this user's email
      const email = profileData?.gmail
      if (email) {
        try {
          const response = await fetch('http://localhost:5000/custom-packages')
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }
          
          const data = await response.json()
          const list = Array.isArray(data?.customPackages) ? data.customPackages : []
          const mine = list
            .filter((p) => (p.email && p.email.toLowerCase() === email.toLowerCase()))
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
          
          if (mine.length > 0 && mine[0]._id) {
            navigate(`/customize-package/${mine[0]._id}`)
          } else {
            navigate('/customize-package')
          }
        } catch (fetchError) {
          console.error('Error fetching custom packages:', fetchError)
          alert('Failed to load custom packages. Redirecting to create new package.')
          navigate('/customize-package')
        }
      } else {
        navigate('/customize-package')
      }
    } catch (error) {
      console.error('Error in handleOpenCustomizePackage:', error)
      alert('Failed to open custom package. Please try again.')
    } finally {
      setButtonLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <UnifiedNav />
      {saveSuccess && (
        <div className="success-toast">
          <svg className="success-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M20 6L9 17l-5-5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Profile updated successfully!
        </div>
      )}

      <div className="profile-wrapper">
        {/* Sidebar */}
        <aside className="profile-sidebar">
          <div className="sidebar-header">
            <div className="avatar-container">
              <div className="avatar">
                {profileData.name.charAt(0).toUpperCase()}
              </div>
              <div className="online-badge"></div>
            </div>
            <h2 className="user-name">{profileData.name}</h2>
            <p className="user-email">{profileData.gmail}</p>
          </div>

          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="7" r="4" strokeWidth="2"/>
              </svg>
              <span>Profile</span>
            </button>
            
                        <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="3" strokeWidth="2"/>
                <path d="M3 6l3.64 14.94M12 3c1.18 0 2.3.3 3.29.83" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>Settings</span>
            </button>
            
            <button 
              className="nav-item"
              onClick={handleAddCard}
              disabled={buttonLoading}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="2" y="4" width="20" height="16" rx="2" strokeWidth="2"/>
                <path d="M12 8v8M8 12h8" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>{buttonLoading ? 'Loading...' : 'Add Card'}</span>
            </button>
            <button
              className="nav-item"
              onClick={handleOpenCustomizePackage}
              disabled={buttonLoading}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 7h18M3 12h18M3 17h18" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>{buttonLoading ? 'Loading...' : 'My Custom Package'}</span>
            </button>
            
            <button 
              className="nav-item"
              onClick={() => {
                try {
                  navigate('/userPaymentHistory')
                } catch (error) {
                  console.error('Navigation error:', error)
                  alert('Failed to navigate to payment history. Please try again.')
                }
              }}
              disabled={buttonLoading}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>Payment History</span>
            </button>

             <button 
              className="nav-item"
              onClick={() => {
                try {
                  navigate('/notification')
                } catch (error) {
                  console.error('Navigation error:', error)
                  alert('Failed to navigate to payment history. Please try again.')
                }
              }}
              disabled={buttonLoading}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>Notification</span>
            </button>
          </nav>

          <div className="sidebar-stats">
            <div className="stat-box">
              <div className="stat-value">{profileData.totalBookings}</div>
              <div className="stat-label">Total Bookings</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">{profileData.joinDate}</div>
              <div className="stat-label">Member Since</div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="profile-content">
          {activeTab === 'profile' && (
            <div className="content-section fade-in">
              <div className="section-header">
                <div>
                  <h1>Personal Information</h1>
                  <p className="section-description">Manage your personal details and information</p>
                </div>
               
                  <button className="btn-primary" onClick={handleEdit}>
                    
                    Edit Profile
                  </button>
                
              </div>

              {isEditing ? (
                <div className="edit-form">
                  <div className="form-grid">
                    <div className="input-group">
                      <label>Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={editData.name}
                        onChange={handleInputChange}
                        placeholder="Enter your name"
                      />
                    </div>
                    <div className="input-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        name="gmail"
                        value={editData.gmail}
                        onChange={handleInputChange}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div className="input-group full-width">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={editData.phoneNumber}
                        onChange={handleInputChange}
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button className="btn-primary" onClick={handleSave} disabled={loading}>
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button className="btn-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="info-grid">
                  <div className="info-card">
                    <div className="info-label">Full Name</div>
                    <div className="info-value">{profileData.name}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Email Address</div>
                    <div className="info-value">{profileData.gmail}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Phone Number</div>
                    <div className="info-value">{profileData.phoneNumber}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Account Status</div>
                    <div className="info-value">
                      <span className="status-badge active">Active</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="content-section fade-in">
              <div className="section-header">
                <div>
                  <h1>Booking History</h1>
                  <p className="section-description">View your past bookings and transactions</p>
                </div>
              </div>

              <div className="history-grid">
                {history.map((item) => (
                  <div key={item.id} className="history-card">
                    <div className="history-icon">{item.icon}</div>
                    <div className="history-details">
                      <h3>{item.service}</h3>
                      <p className="history-date">{item.date}</p>
                    </div>
                    <div className="history-meta">
                      <span className={`status-badge ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                      <span className="history-amount">{item.amount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="content-section fade-in">
              <div className="section-header">
                <div>
                  <h1>Settings</h1>
                  <p className="section-description">Manage your account preferences</p>
                </div>
              </div>

              <div className="settings-group">
                <h3 className="group-title">Notifications</h3>
                <div className="settings-list">
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Email Notifications</h4>
                      <p>Receive booking updates via email</p>
                    </div>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={notifications.email}
                        onChange={() => handleNotificationToggle('email')}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>SMS Notifications</h4>
                      <p>Get text messages for important updates</p>
                    </div>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox"
                        checked={notifications.sms}
                        onChange={() => handleNotificationToggle('sms')}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Privacy Mode</h4>
                      <p>Hide your profile from other users</p>
                    </div>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox"
                        checked={notifications.privacy}
                        onChange={() => handleNotificationToggle('privacy')}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="settings-group">
                <h3 className="group-title">Account Actions</h3>
                <div className="action-grid">
                  <button className="action-card payment-history" onClick={() => navigate('/userPaymentHistory')}>
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <div className="action-content">
                      <h4>Payment History</h4>
                      <p>View your payment transactions</p>
                    </div>
                  </button>
                  <button className="action-card logout" onClick={handleLogout}>
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <div className="action-content">
                      <h4>Logout</h4>
                      <p>Sign out of your account</p>
                    </div>
                  </button>
                  <button className="action-card delete">
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <div className="action-content">
                      <h4>Delete Account</h4>
                      <p>Permanently remove your account</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default ProfileCustomer