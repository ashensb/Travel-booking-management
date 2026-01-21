import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import jsPDF from 'jspdf'
import './ProfileAdmin.css'

function ProfileAdmin() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Administrator',
    status: 'Active',
    permissions: ['Full Access', 'User Management', 'System Settings'],
    department: 'IT Administration',
    location: 'Colombo, Sri Lanka',
    _id: ''
  })
  
  const [editData, setEditData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    department: ''
  })
  
  const [passwordError, setPasswordError] = useState('')
  
  // Real statistics data
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalServiceProviders: 0,
    totalAdmins: 0,
    activeSessions: 0
  })
  
  const [recentActivities, setRecentActivities] = useState([])
  
  // PDF generation state
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [pdfReportType, setPdfReportType] = useState('all') // 'all', 'customers', 'service-providers'

  // Fetch admin profile data and statistics
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true)
        
        // Get admin info from localStorage (similar to customer profile)
        const userInfo = localStorage.getItem('userInfo')
        let adminData = null
        
        if (userInfo) {
          try {
            const parsedUserInfo = JSON.parse(userInfo)
            if (parsedUserInfo.type === 'admin' && parsedUserInfo.user) {
              adminData = parsedUserInfo.user
            }
          } catch (error) {
            console.error('Error parsing user info:', error)
          }
        }
        
        // If no admin data in localStorage, try to fetch first admin from database
        if (!adminData) {
          try {
            const response = await fetch('http://localhost:5000/admins')
            if (response.ok) {
              const data = await response.json()
              if (data.admins && data.admins.length > 0) {
                adminData = data.admins[0]
              }
            }
          } catch (error) {
            console.error('Error fetching admin data:', error)
          }
        }
        
        if (adminData) {
          const formattedData = {
            name: adminData.name || 'Admin User',
            email: adminData.gmail || adminData.email || 'admin@taprobane.com',
            phone: adminData.phoneNumber || adminData.phone || '',
            role: 'Administrator',
            status: 'Active',
            permissions: ['Full Access', 'User Management', 'System Settings'],
            department: 'IT Administration',
            location: 'Colombo, Sri Lanka',
            _id: adminData._id || adminData.id || ''
          }
          setProfileData(formattedData)
          setEditData({
            name: formattedData.name,
            email: formattedData.email,
            phone: formattedData.phone,
            department: formattedData.department,
            password: '',
            confirmPassword: ''
          })
        } else {
          alert('Please log in as an admin to access this page.')
          navigate('/login')
          return
        }
        
        // Fetch statistics data
        await fetchStatistics()
        
      } catch (error) {
        console.error('Error loading admin data:', error)
        alert('Failed to load admin data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    
    fetchAdminData()
  }, [navigate])
  
  // Fetch system statistics
  const fetchStatistics = async () => {
    try {
      // Fetch users count
      const usersResponse = await fetch('http://localhost:5000/users')
      let totalUsers = 0
      if (usersResponse.ok) {
        const usersData = await usersResponse.json()
        totalUsers = usersData.users ? usersData.users.length : 0
      }
      
      // Fetch service providers count
      const spResponse = await fetch('http://localhost:5000/service-providers')
      let totalServiceProviders = 0
      if (spResponse.ok) {
        const spData = await spResponse.json()
        totalServiceProviders = spData.serviceProviders ? spData.serviceProviders.length : 0
      }
      
      // Fetch admins count
      const adminsResponse = await fetch('http://localhost:5000/admins')
      let totalAdmins = 0
      if (adminsResponse.ok) {
        const adminsData = await adminsResponse.json()
        totalAdmins = adminsData.admins ? adminsData.admins.length : 0
      }
      
      setStats({
        totalUsers,
        totalServiceProviders,
        totalAdmins,
        activeSessions: Math.floor(Math.random() * 50) + 10 // This could be tracked in the future
      })
      
    } catch (error) {
      console.error('Error fetching statistics:', error)
    }
  }

  useEffect(() => {
    if (isEditing) {
      setEditData({
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone,
        department: profileData.department,
        password: '',
        confirmPassword: ''
      })
    }
  }, [isEditing, profileData])

  const handleEdit = () => {
    setIsEditing(true)
    setPasswordError('')
  }

  const handleSave = async () => {
    if (editData.password && editData.password !== editData.confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }

    if (editData.password && editData.password.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      return
    }

    if (!profileData._id) {
      alert('Error: Admin ID not found. Please log in again.')
      return
    }

    try {
      setSaving(true)
      
  const response = await fetch(`http://localhost:5000/admins/${profileData._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editData.name,
          gmail: editData.email,
          phoneNumber: editData.phone
        })
      })

      if (response.ok) {
        const updatedData = await response.json()
        const newProfileData = {
          ...profileData,
          name: editData.name,
          email: editData.email,
          phone: editData.phone,
          department: editData.department
        }
        setProfileData(newProfileData)
        
        // Update localStorage if it exists
        const userInfo = localStorage.getItem('userInfo')
        if (userInfo) {
          try {
            const parsedUserInfo = JSON.parse(userInfo)
            if (parsedUserInfo.type === 'admin') {
              parsedUserInfo.user = {
                ...parsedUserInfo.user,
                name: editData.name,
                gmail: editData.email,
                phoneNumber: editData.phone
              }
              localStorage.setItem('userInfo', JSON.stringify(parsedUserInfo))
            }
          } catch (error) {
            console.error('Error updating localStorage:', error)
          }
        }

        setEditData({
          ...editData,
          password: '',
          confirmPassword: ''
        })

        setIsEditing(false)
        setPasswordError('')
        alert('Profile updated successfully!')
      } else {
        const errorData = await response.text()
        throw new Error(errorData || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      alert('Failed to update profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setEditData({
      name: profileData.name,
      email: profileData.email,
      phone: profileData.phone,
      department: profileData.department,
      password: '',
      confirmPassword: ''
    })
    setIsEditing(false)
    setPasswordError('')
  }

  const handleLogout = () => {
    localStorage.removeItem('userInfo')
    alert('Logged out successfully!')
    navigate('/')
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setEditData(prev => ({
      ...prev,
      [name]: value
    }))
    
    if (name === 'password' || name === 'confirmPassword') {
      setPasswordError('')
    }
  }

  const getActivityTypeColor = (type) => {
    switch (type) {
      case 'update': return '#3498db'
      case 'delete': return '#e74c3c'
      case 'create': return '#2ecc71'
      case 'system': return '#9b59b6'
      case 'approve': return '#f39c12'
      default: return '#95a5a6'
    }
  }

  // PDF Generation Functions
  const generatePDFReport = async () => {
    try {
      setIsGeneratingPDF(true)
      
      // Fetch data based on report type
      let usersData = []
      let serviceProvidersData = []
      let reportTitle = ''
      
      if (pdfReportType === 'all' || pdfReportType === 'customers') {
        const usersResponse = await fetch('http://localhost:5000/users')
        if (usersResponse.ok) {
          const usersResult = await usersResponse.json()
          usersData = usersResult.users || []
        }
      }
      
      if (pdfReportType === 'all' || pdfReportType === 'service-providers') {
        const spResponse = await fetch('http://localhost:5000/service-providers')
        if (spResponse.ok) {
          const spResult = await spResponse.json()
          serviceProvidersData = spResult.serviceProviders || []
        }
      }
      
      // Create PDF
      const pdf = new jsPDF()
      
      // Set up PDF styling
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      
      // Header
      pdf.setFillColor(220, 38, 38) // Red background for admin theme
      pdf.rect(0, 0, pageWidth, 30, 'F')
      
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(20)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Taprobane Travel System', 20, 20)
      
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'normal')
      pdf.text('User Management Report', 20, 25)
      
      // Reset text color
      pdf.setTextColor(0, 0, 0)
      
      // Report title and date
      pdf.setFontSize(16)
      pdf.setFont('helvetica', 'bold')
      pdf.text('User Details Report', 20, 50)
      
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
  pdf.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 20, 60)
  pdf.text(`Generated by: ${profileData.name} (${profileData.role})`, 20, 65)
      
      let yPosition = 80
      
      // Add summary statistics
      pdf.setFontSize(12)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Summary Statistics:', 20, yPosition)
      yPosition += 10
      
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
  pdf.text(`Total Users: ${usersData.length}`, 20, yPosition)
      yPosition += 6
  pdf.text(`Total Service Providers: ${serviceProvidersData.length}`, 20, yPosition)
      yPosition += 6
  pdf.text(`Total Administrators: ${stats.totalAdmins}`, 20, yPosition)
      yPosition += 6
  pdf.text(`Active Sessions: ${stats.activeSessions}`, 20, yPosition)
      yPosition += 15
      
      // Add users data if included
      if (usersData.length > 0) {
        pdf.setFontSize(12)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Customer Details:', 20, yPosition)
        yPosition += 10
        
        // Table headers
        pdf.setFontSize(8)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Name', 20, yPosition)
        pdf.text('Email', 60, yPosition)
        pdf.text('Phone', 120, yPosition)
        pdf.text('ID', 160, yPosition)
        yPosition += 6
        
        // Draw line under headers
        pdf.setDrawColor(0, 0, 0)
        pdf.line(20, yPosition, 190, yPosition)
        yPosition += 3
        
        // Add user data
        pdf.setFont('helvetica', 'normal')
        usersData.forEach((user, index) => {
          if (yPosition > pageHeight - 20) {
            pdf.addPage()
            yPosition = 20
          }
          
          pdf.text(user.name || 'N/A', 20, yPosition)
          pdf.text(user.gmail || 'N/A', 60, yPosition)
          pdf.text(user.phoneNumber || 'N/A', 120, yPosition)
          pdf.text(user._id ? user._id.substring(0, 8) + '...' : 'N/A', 160, yPosition)
          yPosition += 6
        })
        
        yPosition += 10
      }
      
      // Add service providers data if included
      if (serviceProvidersData.length > 0) {
        if (yPosition > pageHeight - 40) {
          pdf.addPage()
          yPosition = 20
        }
        
        pdf.setFontSize(12)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Service Provider Details:', 20, yPosition)
        yPosition += 10
        
        // Table headers
        pdf.setFontSize(8)
        pdf.setFont('helvetica', 'bold')
        pdf.text('Name', 20, yPosition)
        pdf.text('Email', 60, yPosition)
        pdf.text('Phone', 120, yPosition)
        pdf.text('Service Type', 160, yPosition)
        yPosition += 6
        
        // Draw line under headers
        pdf.setDrawColor(0, 0, 0)
        pdf.line(20, yPosition, 190, yPosition)
        yPosition += 3
        
        // Add service provider data
        pdf.setFont('helvetica', 'normal')
        serviceProvidersData.forEach((sp, index) => {
          if (yPosition > pageHeight - 20) {
            pdf.addPage()
            yPosition = 20
          }
          
          pdf.text(sp.name || 'N/A', 20, yPosition)
          pdf.text(sp.gmail || 'N/A', 60, yPosition)
          pdf.text(sp.phoneNumber || 'N/A', 120, yPosition)
          pdf.text(sp.serviceType || 'N/A', 160, yPosition)
          yPosition += 6
        })
      }
      
      // Footer
      const totalPages = pdf.internal.getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i)
        pdf.setFontSize(8)
        pdf.setFont('helvetica', 'normal')
  pdf.text(`Page ${i} of ${totalPages}`, pageWidth - 30, pageHeight - 10)
        pdf.text('Taprobane Travel System - Admin Report', 20, pageHeight - 10)
      }
      
      // Save the PDF
  const fileName = `user_report_${pdfReportType}_${new Date().toISOString().split('T')[0]}.pdf`
      pdf.save(fileName)
      
      alert('PDF report generated successfully!')
      
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Failed to generate PDF report. Please try again.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  // Loading state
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
      <div className="profile-wrapper">
        
        {/* Sidebar */}
        <aside className="profile-sidebar">
          <div className="sidebar-header">
            <div className="avatar-container">
              <div className="avatar admin-avatar-gradient">
                {profileData.name.charAt(0).toUpperCase()}
              </div>
              <div className="online-badge"></div>
            </div>
            <h2 className="user-name">{profileData.name}</h2>
            <p className="user-email">{profileData.email}</p>
            <div className="admin-role-badge">
              <span className="role-badge">{profileData.role}</span>
            </div>
          </div>

          <nav className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth="2" strokeLinecap="round"/>
                <polyline points="9,22 9,12 15,12 15,22" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>Overview</span>
            </button>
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
              className={`nav-item ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>Activity</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="3" strokeWidth="2"/>
                <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span>Settings</span>
            </button>
          </nav>

          <div className="sidebar-stats">
            <div className="stat-box">
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">{stats.totalServiceProviders}</div>
              <div className="stat-label">Service Providers</div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="profile-content">
          <div className="profile-top-actions">
          <button className="back-btn" onClick={() => navigate('/admin')} title="Go back">← Back</button>
        </div>
          {activeTab === 'overview' && (
            <div className="content-section fade-in">
              <div className="section-header">
                <div>
                  <h1>Admin Dashboard</h1>
                  <p className="section-description">Overview of system statistics and quick actions</p>
                </div>
                <button className="btn-primary" onClick={() => navigate('/DashAdmin')}>
                  <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Dashboard
                </button>
              </div>
              
              <div className="info-grid admin-stats-grid">
                <div className="info-card">
                  <div className="info-label">Total Users</div>
                  <div className="info-value">{stats.totalUsers}</div>
                </div>
                <div className="info-card">
                  <div className="info-label">Service Providers</div>
                  <div className="info-value">{stats.totalServiceProviders}</div>
                </div>
                <div className="info-card">
                  <div className="info-label">Administrators</div>
                  <div className="info-value">{stats.totalAdmins}</div>
                </div>
                <div className="info-card">
                  <div className="info-label">Active Sessions</div>
                  <div className="info-value">{stats.activeSessions}</div>
                </div>
              </div>

              <div className="quick-actions-section">
                <h3 className="group-title">Quick Actions</h3>
                <div className="action-grid">
                  <button className="action-card" onClick={() => navigate('/DashAdmin')}>
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <div className="action-content">
                      <h4>Admin Dashboard</h4>
                      <p>Access detailed analytics and reports</p>
                    </div>
                  </button>
                  <button className="action-card">
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeWidth="2" strokeLinecap="round"/>
                      <circle cx="9" cy="7" r="4" strokeWidth="2"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" strokeWidth="2" strokeLinecap="round"/>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <div className="action-content">
                      <h4>Manage Users</h4>
                      <p>View and manage user accounts</p>
                    </div>
                  </button>
                  <button className="action-card">
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M3 21h18" strokeWidth="2" strokeLinecap="round"/>
                      <path d="M5 21V7l8-4v18" strokeWidth="2" strokeLinecap="round"/>
                      <path d="M19 21V11l-6-4" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <div className="action-content">
                      <h4>Service Providers</h4>
                      <p>Manage business partnerships</p>
                    </div>
                  </button>
                  <button className="action-card" onClick={generatePDFReport} disabled={isGeneratingPDF}>
                    <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2" strokeLinecap="round"/>
                      <polyline points="14,2 14,8 20,8" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <div className="action-content">
                      <h4>{isGeneratingPDF ? 'Generating PDF...' : 'Generate PDF Report'}</h4>
                      <p>Create detailed user reports</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* PDF Report Configuration */}
              <div className="pdf-report-section">
                <h3 className="group-title">PDF Report Configuration</h3>
                <div className="pdf-config-card">
                  <div className="pdf-config-content">
                    <div className="config-item">
                      <label className="config-label">Report Type:</label>
                      <select 
                        value={pdfReportType} 
                        onChange={(e) => setPdfReportType(e.target.value)}
                        className="config-select"
                        disabled={isGeneratingPDF}
                      >
                        <option value="all">All Users (Customers + Service Providers)</option>
                        <option value="customers">Customers Only</option>
                        <option value="service-providers">Service Providers Only</option>
                      </select>
                    </div>
                    <div className="config-description">
                      <p>Select the type of users to include in your PDF report. The report will include detailed information about the selected user types.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="content-section fade-in">
              <div className="section-header">
                <div>
                  <h1>Personal Information</h1>
                  <p className="section-description">Manage your personal details and information</p>
                </div>
                {!isEditing && (
                  <button className="btn-primary" onClick={handleEdit}>
                    <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" strokeWidth="2" strokeLinecap="round"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Edit Profile
                  </button>
                )}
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
                        name="email"
                        value={editData.email}
                        onChange={handleInputChange}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div className="input-group">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={editData.phone}
                        onChange={handleInputChange}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    <div className="input-group">
                      <label>Department</label>
                      <input
                        type="text"
                        name="department"
                        value={editData.department}
                        onChange={handleInputChange}
                        placeholder="Enter your department"
                      />
                    </div>
                    <div className="input-group full-width">
                      <label>New Password</label>
                      <input
                        type="password"
                        name="password"
                        value={editData.password}
                        onChange={handleInputChange}
                        placeholder="Leave blank to keep current password"
                      />
                    </div>
                    <div className="input-group full-width">
                      <label>Confirm Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={editData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Confirm new password"
                      />
                      {passwordError && <p className="password-error">{passwordError}</p>}
                    </div>
                  </div>
                  <div className="form-actions">
                    <button className="btn-primary" onClick={handleSave} disabled={saving}>
                      {saving ? 'Saving...' : 'Save Changes'}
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
                    <div className="info-value">{profileData.email}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Phone Number</div>
                    <div className="info-value">{profileData.phone}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Department</div>
                    <div className="info-value">{profileData.department}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Location</div>
                    <div className="info-value">{profileData.location}</div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Account Status</div>
                    <div className="info-value">
                      <span className="status-badge active">Active</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="settings-group">
                <h3 className="group-title">Permissions</h3>
                <div className="permissions-list">
                  {profileData.permissions.map((permission, index) => (
                    <span key={index} className="permission-badge">
                      {permission}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="content-section fade-in">
              <div className="section-header">
                <div>
                  <h1>Recent Activity</h1>
                  <p className="section-description">View your recent administrative actions and system activities</p>
                </div>
              </div>

              <div className="history-grid">
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity, index) => (
                    <div key={index} className="history-card">
                      <div className="history-icon" style={{ color: getActivityTypeColor(activity.type) }}>
                        {activity.icon}
                      </div>
                      <div className="history-details">
                        <h3>{activity.action}</h3>
                        <p className="history-date">{activity.user}</p>
                      </div>
                      <div className="history-meta">
                        <span className="history-amount">{activity.time}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="history-card">
                    <div className="history-icon">📋</div>
                    <div className="history-details">
                      <h3>No Recent Activity</h3>
                      <p className="history-date">Activity logs will appear here when you perform administrative actions</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="content-section fade-in">
              <div className="section-header">
                <div>
                  <h1>Settings</h1>
                  <p className="section-description">Manage your account preferences and security settings</p>
                </div>
              </div>

              <div className="settings-group">
                <h3 className="group-title">Notifications</h3>
                <div className="settings-list">
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Email Notifications</h4>
                      <p>Receive important updates and announcements</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Two-Factor Authentication (2FA)</h4>
                      <p>Add an extra layer of security to your account</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>Security Alerts</h4>
                      <p>Get notified about suspicious activity</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="setting-item">
                    <div className="setting-info">
                      <h4>System Monitoring</h4>
                      <p>Receive alerts about system performance</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="settings-group">
                <h3 className="group-title">Security Information</h3>
                <div className="info-grid">
                  <div className="info-card">
                    <div className="info-label">Account Status</div>
                    <div className="info-value">
                      <span className="status-badge active">Active</span>
                    </div>
                  </div>
                  <div className="info-card">
                    <div className="info-label">Admin Role</div>
                    <div className="info-value">{profileData.role}</div>
                  </div>
                </div>
              </div>

              <div className="settings-group">
                <h3 className="group-title">Account Actions</h3>
                <div className="action-grid">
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
                      <h4>Deactivate Account</h4>
                      <p>Permanently deactivate your admin account</p>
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

export default ProfileAdmin