import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './DashAdmin.css'

function DashAdmin() {
  const navigate = useNavigate()
  
  // State management
  const [activeTab, setActiveTab] = useState('customers')
  const [users, setUsers] = useState([])
  const [serviceProviders, setServiceProviders] = useState([])
  const [loading, setLoading] = useState({ customers: false, serviceProviders: false })
  const [error, setError] = useState({ customers: '', serviceProviders: '' })
  const [query, setQuery] = useState('')
  const [editingItem, setEditingItem] = useState(null)

  // Mocked admin; in real app, read from auth context/token
  const admin = {
    name: 'Admin User',
    gmail: 'admin@taprobane.com'
  }

  // Fetch functions
  const fetchUsers = () => {
    setLoading(prev => ({ ...prev, customers: true }))
    setError(prev => ({ ...prev, customers: '' }))
    fetch("http://localhost:5000/users")
      .then(async (res) => {
        if (!res.ok) {
          const t = await res.text()
          throw new Error(t || 'Failed to load users')
        }
        return res.json()
      })
      .then((data) => setUsers(data.users || []))
      .catch((err) => setError(prev => ({ ...prev, customers: err.message || 'Failed to load users' })))
      .finally(() => setLoading(prev => ({ ...prev, customers: false })))
  }

  const fetchServiceProviders = () => {
    setLoading(prev => ({ ...prev, serviceProviders: true }))
    setError(prev => ({ ...prev, serviceProviders: '' }))
    console.log('Fetching service providers from: http://localhost:5000/service-providers')
    
    fetch("http://localhost:5000/service-providers")
      .then(async (res) => {
        console.log('Service providers response status:', res.status)
        if (!res.ok) {
          const t = await res.text()
          console.error('Service providers fetch error:', t)
          throw new Error(t || 'Failed to load service providers')
        }
        return res.json()
      })
      .then((data) => {
        console.log('Service providers data received:', data)
        console.log('Number of service providers:', data.serviceProviders?.length || 0)
        setServiceProviders(data.serviceProviders || [])
      })
      .catch((err) => {
        console.error('Service providers fetch error:', err)
        setError(prev => ({ ...prev, serviceProviders: err.message || 'Failed to load service providers' }))
      })
      .finally(() => setLoading(prev => ({ ...prev, serviceProviders: false })))
  }

  useEffect(() => {
    fetchUsers()
    fetchServiceProviders()
  }, [])

  // Filter functions
  const filteredUsers = useMemo(() => {
    if (!query) return users
    const q = query.toLowerCase()
    return users.filter((u) =>
      (u.name || '').toLowerCase().includes(q) ||
      (u.gmail || '').toLowerCase().includes(q) ||
      String(u.phoneNumber || '').toLowerCase().includes(q)
    )
  }, [users, query])

  const filteredServiceProviders = useMemo(() => {
    if (!query) return serviceProviders
    const q = query.toLowerCase()
    return serviceProviders.filter((sp) =>
      (sp.name || '').toLowerCase().includes(q) ||
      (sp.gmail || '').toLowerCase().includes(q) ||
      String(sp.phoneNumber || '').toLowerCase().includes(q) ||
      (sp.serviceType || '').toLowerCase().includes(q) ||
      (sp.location || '').toLowerCase().includes(q)
    )
  }, [serviceProviders, query])

  // Delete functions
  const handleDelete = (id, type) => {
    if (!window.confirm(`Delete this ${type}?`)) return
    
    const endpoint = type === 'customer' ? 'users' : 'service-providers'
    
    console.log(`Deleting ${type} with ID: ${id} from endpoint: ${endpoint}`)
    
    fetch(`http://localhost:5000/${endpoint}/${id}`, { method: 'DELETE' })
      .then(async (res) => {
        console.log(`Delete response status: ${res.status}`)
        if (!res.ok) {
          const t = await res.text()
          console.error('Delete error:', t)
          throw new Error(t || 'Delete failed')
        }
        if (type === 'customer') fetchUsers()
        else fetchServiceProviders()
        alert(`${type} deleted successfully!`)
      })
      .catch((e) => {
        console.error('Delete error:', e)
        alert('Error deleting: ' + e.message)
      })
  }

  // Edit function
  const handleEdit = (item, type) => {
    setEditingItem({ ...item, type })
  }

  // Approve / Reject service provider
  const handleSetStatus = (id, status) => {
    if (!window.confirm(`Are you sure you want to ${status} this service provider?`)) return
    fetch(`http://localhost:5000/service-providers/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
      .then(async (res) => {
        if (!res.ok) {
          const t = await res.text()
          throw new Error(t || 'Failed to update status')
        }
        alert(`Service provider ${status}`)
        fetchServiceProviders()
      })
      .catch((e) => {
        console.error('Status update error:', e)
        alert('Error updating status: ' + e.message)
      })
  }

  const handleSaveEdit = () => {
    if (!editingItem) return
    
    const { _id, type, ...updateData } = editingItem
    const endpoint = type === 'customer' ? 'users' : 'service-providers'
    
    console.log(`Updating ${type} with ID: ${_id}`, updateData)
    
    fetch(`http://localhost:5000/${endpoint}/${_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData)
    })
      .then(async (res) => {
        console.log(`Update response status: ${res.status}`)
        if (!res.ok) {
          const t = await res.text()
          console.error('Update error:', t)
          throw new Error(t || 'Update failed')
        }
        setEditingItem(null)
        if (type === 'customer') fetchUsers()
        else fetchServiceProviders()
        alert(`${type} updated successfully!`)
      })
      .catch((e) => {
        console.error('Update error:', e)
        alert('Error updating: ' + e.message)
      })
  }

  // Render table based on active tab
  const renderTable = () => {
    const currentLoading = loading[activeTab]
    const currentError = error[activeTab]
    
    if (activeTab === 'customers') {
      return (
        <>
          {currentError && <div className="error">{currentError}</div>}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Gmail</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentLoading ? (
                  <tr><td colSpan={4} className="muted">Loading…</td></tr>
                ) : filteredUsers.length === 0 ? (
                  <tr><td colSpan={4} className="muted">No customers found</td></tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.gmail}</td>
                      <td>{u.phoneNumber}</td>
                      <td className="row-actions">
                        <button className="btn btn-small btn-primary" onClick={() => handleEdit(u, 'customer')}>Edit</button>
                        <button className="btn btn-danger btn-small" onClick={() => handleDelete(u._id, 'customer')}>Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )
    }
    
    if (activeTab === 'service-providers') {
      return (
        <>
          {currentError && <div className="error">{currentError}</div>}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Gmail</th>
                  <th>Phone</th>
                  <th>Service Type</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                  {currentLoading ? (
                  <tr><td colSpan={6} className="muted">Loading…</td></tr>
                ) : filteredServiceProviders.length === 0 ? (
                  <tr><td colSpan={6} className="muted">No service providers found</td></tr>
                ) : (
                  filteredServiceProviders.map((sp) => (
                    <tr key={sp._id}>
                      <td>{sp.name}</td>
                      <td>{sp.gmail}</td>
                      <td>{sp.phoneNumber}</td>
                      <td>{sp.serviceType}</td>
                      <td>{sp.location}</td>
                      <td className="muted">{sp.status || 'pending'}</td>
                      <td className="row-actions">
                        <button className="btn btn-small btn-primary" onClick={() => handleEdit(sp, 'service-provider')}>Edit</button>
                        <button className="btn btn-danger btn-small" onClick={() => handleDelete(sp._id, 'service-provider')}>Delete</button>
                        {sp.status !== 'approved' && (
                          <button className="btn btn-success btn-small" onClick={() => handleSetStatus(sp._id, 'approved')}>Approve</button>
                        )}
                        {sp.status !== 'rejected' && (
                          <button className="btn btn-warning btn-small" onClick={() => handleSetStatus(sp._id, 'rejected')}>Reject</button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )
    }
  }

  const refreshData = () => {
    if (activeTab === 'customers') fetchUsers()
    else fetchServiceProviders()
  }

  return (
    <div className="admin-page">
      <div className="admin-container grid">
        {/* Left: Admin summary */}
        <aside className="admin-aside">
          <div className="admin-card">
            
            <div>
              <h2>{admin.name}</h2>
              <p className="muted">{admin.gmail}</p>
            </div>
          </div>
          <div className="admin-stats">
            <div className="stat"><span className="stat-num">{users.length}</span><span className="stat-label">Customers</span></div>
            <div className="stat"><span className="stat-num">{serviceProviders.length}</span><span className="stat-label">Service Providers</span></div>
          </div>
        </aside>

        {/* Right: Main content */}
        <main className="admin-main">
          <div className="admin-header">
            <div className="admin-header-left">
              <button 
                className="profile-btn" 
                onClick={() => navigate('/ProfileAdmin')}
                title="Back to Profile"
              >
                <span className="profile-icon">👤</span>
                <span className="profile-text">Back to Profile</span>
              </button>
              <div className="admin-title-section">
                <h1>Admin Dashboard</h1>
                <p className="muted">Manage users, service providers, and administrators</p>
              </div>
            </div>
            <div className="actions">
              <input
                className="search"
                placeholder="Search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button className="btn" onClick={refreshData} disabled={loading[activeTab]}>
                {loading[activeTab] ? 'Refreshing…' : 'Refresh'}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveTab('customers')}
            >
              Customers ({users.length})
            </button>
            <button 
              className={`tab ${activeTab === 'service-providers' ? 'active' : ''}`}
              onClick={() => setActiveTab('service-providers')}
            >
              Service Providers ({serviceProviders.length})
            </button>
          </div>

          {/* Table content */}
          {renderTable()}

          {/* Edit Modal */}
          {editingItem && (
            <div className="modal-overlay">
              <div className="modal">
                <h3>Edit {editingItem.type === 'customer' ? 'Customer' : 'Service Provider'}</h3>
                <div className="modal-content">
                  <input
                    type="text"
                    placeholder="Name"
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                  />
                  <input
                    type="email"
                    placeholder="Gmail"
                    value={editingItem.gmail}
                    onChange={(e) => setEditingItem({...editingItem, gmail: e.target.value})}
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={editingItem.phoneNumber}
                    onChange={(e) => setEditingItem({...editingItem, phoneNumber: e.target.value})}
                  />
                  {editingItem.type === 'service-provider' && (
                    <>
                      <input
                        type="text"
                        placeholder="Service Type"
                        value={editingItem.serviceType || ''}
                        onChange={(e) => setEditingItem({...editingItem, serviceType: e.target.value})}
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={editingItem.location || ''}
                        onChange={(e) => setEditingItem({...editingItem, location: e.target.value})}
                      />
                    </>
                  )}
                </div>
                <div className="modal-actions">
                  <button className="btn btn-primary" onClick={handleSaveEdit}>Save</button>
                  <button className="btn btn-secondary" onClick={() => setEditingItem(null)}>Cancel</button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default DashAdmin