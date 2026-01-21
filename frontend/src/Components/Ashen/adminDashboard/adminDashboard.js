import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./adminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear all admin-related data from localStorage
    localStorage.removeItem('userInfo');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('forceAdmin'); // Remove admin override if set
    
    alert('Logged out successfully!');
    navigate('/login');
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">Admin Panel</h2>
        <ul className="menu">
          
          <li className="menu-divider">Management Categories</li>
          <li style={{ cursor: 'pointer' }} onClick={() => navigate('/Mpackages')}> Package Dashboard</li>
          <li style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/feedback')}> Feedback Dashboard</li>
          <li><Link to="/admin/bookings" style={{ color: 'inherit', textDecoration: 'none' }}> Booking Dashboard</Link></li>
          <li><Link to="/allPayments" style={{ color: 'inherit', textDecoration: 'none' }}> Payment Management</Link></li>
         
          <li style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/users')}> User Profile Dashboard</li>
        </ul>
        <div className="profile">
          <div className="admin-info">
            <p>Admin User</p>
            <button 
              className="logout-btn"
              onClick={handleLogout}
              title="Logout from admin panel"
            >
              <svg className="logout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">
        <header className="header">
          <h1>Admin Management Dashboard</h1>
        </header>

        {/* Dashboard Categories */}
        <section className="dashboard-categories">
          <h2>Management Categories</h2>
          <div className="category-grid">
            <div className="category-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/Mpackages')}>
              <div className="category-icon">📦</div>
              <h3>Package Dashboard</h3>
              <p>Manage service packages, pricing, and package analytics</p>
              <div className="category-status active">Open</div>
            </div>

            <div className="category-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/feedback')}>
              <div className="category-icon">💬</div>
              <h3>Feedback Dashboard</h3>
              <p>View customer feedback, ratings, and manage reviews</p>
              <div className="category-status active">Open</div>
            </div>

            <div className="category-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/bookings')}>
              <div className="category-icon">📅</div>
              <h3>Booking Dashboard</h3>
              <p>Manage appointments, bookings, and scheduling</p>
              <div className="category-status active">Open</div>
            </div>

            <div className="category-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/allPayments')}>
              <div className="category-icon">💳</div>
              <h3>Payment Management</h3>
              <p>Manage all payment transactions and statuses</p>
              <div className="category-status active">Open</div>
            </div>

            <Link to="/ProfileAdmin" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="category-card" style={{ cursor: 'pointer' }}>
                <div className="category-icon">👤</div>
                <h3>User Profile Dashboard</h3>
                <p>Manage user accounts, profiles, and user analytics</p>
                <div className="category-status active">Open</div>
              </div>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;