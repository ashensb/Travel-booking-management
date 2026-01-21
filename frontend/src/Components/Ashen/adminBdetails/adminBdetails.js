import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './adminBdetails.css';

const BOOKINGS_URL = 'http://localhost:5000/bookings';

function AdminBdetails() {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('name'); // 'name' or 'id'
  const navigate = useNavigate();

  const loadBookings = async () => {
    try {
      const res = await axios.get(BOOKINGS_URL);
      setBookings(res.data.bookings || []);
      setFilteredBookings(res.data.bookings || []);
      setLoading(false);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  useEffect(() => { loadBookings(); }, []);

  const handleDelete = async (id) => {
    const ok = window.confirm('Delete this booking?');
    if (!ok) return;
    try {
      await axios.delete(`${BOOKINGS_URL}/${id}`);
      setBookings(prev => prev.filter(b => b.id !== id));
      setFilteredBookings(prev => prev.filter(b => b.id !== id));
    } catch (e) {
      alert('Delete failed');
    }
  };

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setFilteredBookings(bookings);
      return;
    }

  const filtered = bookings.filter(booking => {
      if (searchType === 'name') {
        return booking.name.toLowerCase().includes(searchTerm.toLowerCase());
      } else if (searchType === 'id') {
        return String(booking.id).includes(searchTerm);
      }
      return false;
    });

    setFilteredBookings(filtered);
  };

  // Real-time search as you type
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (!value.trim()) {
      setFilteredBookings(bookings);
      return;
    }

    const filtered = bookings.filter(booking => {
      if (searchType === 'name') {
        return booking.name.toLowerCase().includes(value.toLowerCase());
      } else if (searchType === 'id') {
        return String(booking.id).includes(value);
      }
      return false;
    });

    setFilteredBookings(filtered);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setFilteredBookings(bookings);
  };

  if (loading) return <div style={{ padding: 20 }}>Loading...</div>;
  if (error) return <div style={{ padding: 20, color: 'red' }}>Error: {error}</div>;



  return (
    <div className="admin-layout" style={{ display: 'flex' }}>
      <aside className="sidebar" style={{ minHeight: '100vh' }}>
        <h2 className="logo">Admin Panel</h2>
        <ul className="menu">
          <li style={{ cursor: 'pointer' }} onClick={() => navigate('/admin')}>🏠 Dashboard</li>
          <li className="menu-divider">Management</li>
          <li className="active">📅 Booking Dashboard</li>
        </ul>
        <div className="profile">
          
          <p>Admin User</p>
        </div>
      </aside>



      <main className="admin-main" style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', padding: 20 }}>
        <div style={{ width: '100%', maxWidth: '100%' }}>
          <h2 style={{ textAlign: 'center', marginBottom: 16 }}>All Bookings</h2>
          
          {/* Search Section */}
          <div style={{ 
            background: '#937171ff', 
            padding: 16, 
            borderRadius: 8, 
            marginBottom: 16, 
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label style={{ fontWeight: 'bold', fontSize: 14 }}>Search by:</label>
              <select 
                value={searchType} 
                onChange={(e) => setSearchType(e.target.value)}
                style={{ padding: '6px 8px', border: '1px solid #ddd', borderRadius: 4 }}
              >
                <option value="name">Name</option>
                <option value="id">ID</option>
              </select>
            </div>
            
            <input
              type="text"
              placeholder={`Enter ${searchType} to search...`}
              value={searchTerm}
              onChange={handleSearchChange}
              style={{ 
                padding: '8px 12px', 
                border: '1px solid #ddd', 
                borderRadius: 4, 
                minWidth: 200,
                flex: 1
              }}
            />
            
            <button 
              onClick={handleSearch}
              style={{ 
                padding: '8px 16px', 
                background: '#2563eb', 
                color: 'white', 
                border: 'none', 
                borderRadius: 4, 
                cursor: 'pointer' 
              }}
            >
              Search
            </button>
            
            <button 
              onClick={handleClearSearch}
              style={{ 
                padding: '8px 16px', 
                background: '#ca2017ff', 
                color: 'white', 
                border: 'none', 
                borderRadius: 4, 
                cursor: 'pointer' 
              }}
            >
              Clear
            </button>
          </div>

          {/* Results Count */}
          <div style={{ marginBottom: 12, fontSize: 14, color: '#6b7280' }}>
            Showing {filteredBookings.length} of {bookings.length} bookings
          </div>

          <div className="container" style={{ padding: 20, overflowX: 'auto' }}>
          <table className="table table-hover">
        <thead>
          <tr>
                <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Date</th>
            <th>Phone</th>
                <th>Visitors</th>
                <th>Vehicle</th>
                <th>Request</th>
                <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredBookings.map(b => (
            <tr key={b.id}>
                  <td data-label="ID">{b.id}</td>
              <td data-label="Name">{b.name}</td>
              <td data-label="Email">{b.email}</td>
              <td data-label="Date">{b.date}</td>
              <td data-label="Phone">{b.phone}</td>
                  <td data-label="Visitors">{b.visitors}</td>
                  <td data-label="Vehicle">{b.vehicle}</td>
                  <td data-label="Request">{b.request}</td>
              <td data-label="Actions" style={{ display: 'flex', gap: 8 }}>
                    <button className="button" onClick={() => handleDelete(b.id)} aria-label="Delete booking">
                      <svg viewBox="0 0 448 512" className="svgIcon"><path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z"></path></svg>
                    </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {filteredBookings.length === 0 && searchTerm && (
        <div style={{ textAlign: 'center', padding: 20, color: '#6b7280' }}>
          No bookings found matching "{searchTerm}"
        </div>
      )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminBdetails;