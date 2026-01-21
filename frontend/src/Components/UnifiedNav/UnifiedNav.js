import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import './UnifiedNav.css';

function UnifiedNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  // If we're on an admin page, don't render the unified nav
  const hideOnAdmin = location && (location.pathname === '/DashAdmin' || location.pathname.startsWith('/admin'));

  // Check user role from localStorage
  useEffect(() => {
    const role = localStorage.getItem('userRole');
    const userInfo = localStorage.getItem('userInfo');
    
    // Check for userRole first, then check userInfo for backward compatibility
    if (role) {
      setUserRole(role);
    } else if (userInfo) {
      try {
        const parsedUserInfo = JSON.parse(userInfo);
        if (parsedUserInfo.type) {
          setUserRole(parsedUserInfo.type);
        }
      } catch (error) {
        console.error('Error parsing userInfo:', error);
        setUserRole(null);
      }
    } else {
      setUserRole(null);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('userInfo');
    localStorage.removeItem('userId');
    setUserRole(null);
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  if (hideOnAdmin) return null;

  return (
    <nav className="unified-nav">
      <div className="nav-container">
        {/* Brand/Logo */}
        <div className="nav-brand" onClick={() => navigate('/')}>
          
          <span className="brand-text">Thaprobane</span>
        </div>

        {/* Desktop Navigation */}
        <div className="nav-links-desktop">
          <div className='navI'>
          <NavLink 
            to="/mainhome" 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
             Home
          </NavLink>
          </div>
          
          <div className='navI'>
          <NavLink 
            to="/feedback" 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
             Feedback
          </NavLink>
          </div>
          
          <div className='navI'>
          <NavLink 
            to="/about" 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            ℹ About Us
          </NavLink>
          </div>


           <div className='navI'>
          <NavLink 
            to="/ProfileCustomer" 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            My Profile
          </NavLink>
          </div>
          {/* Admin Links - Only show for admin users */}
          {userRole === 'admin' && (
            <>
              <NavLink 
                to="/DashAdmin" 
                className={({ isActive }) => `nav-link admin-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                 Admin Dashboard
              </NavLink>
              <NavLink 
                to="/allPayments" 
                className={({ isActive }) => `nav-link admin-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                💰 All Payments
              </NavLink>
              <NavLink 
                to="/admin/bookings" 
                className={({ isActive }) => `nav-link admin-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                📋 Admin Bookings
              </NavLink>

              
            </>
          )}

          {/* User Authentication Links */}
          {!userRole ? (
            <>
             <div className='navI'>
              <NavLink 
                to="/login" 
                className={({ isActive }) => `nav-link auth-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                🔐 Login
              </NavLink>

              </div>

              <div className='navI'>
              <NavLink 
                to="/signup" 
                className={({ isActive }) => `nav-link auth-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                ✨ Sign Up
              </NavLink>
              </div>
            </>
          ) : (
            <div className="user-menu">
              <span className="user-welcome">👋 Welcome, {userRole}</span>
              <button 
                className="logout-btn"
                onClick={handleLogout}
              >
                 Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn"
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <span className={`hamburger ${isMenuOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-content">
          <NavLink 
            to="/mainhome" 
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            🏠 Home
          </NavLink>
          
          <NavLink 
            to={userRole ? "/bookings/add" : "/login"}
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            📅 Bookings
          </NavLink>
          
          <NavLink 
            to="/feedback" 
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            💬 Feedback
          </NavLink>
          <NavLink 
            to="/about" 
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            ℹ️ About Us
          </NavLink>
          
          <NavLink 
            to="/view-feedback" 
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            📊 View Feedback
          </NavLink>

          <NavLink 
            to="/homePayment" 
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            💳 Payments
          </NavLink>

          <NavLink 
            to="/explore" 
            className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
            onClick={closeMenu}
          >
            🔍 Explore
          </NavLink>

          {/* Admin Links for Mobile */}
          {userRole === 'admin' && (
            <>
              <NavLink 
                to="/DashAdmin" 
                className={({ isActive }) => `mobile-nav-link admin-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                🛠️ Admin Dashboard
              </NavLink>
              <NavLink 
                to="/allPayments" 
                className={({ isActive }) => `mobile-nav-link admin-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                💰 All Payments
              </NavLink>
              <NavLink 
                to="/admin/bookings" 
                className={({ isActive }) => `mobile-nav-link admin-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                📋 Admin Bookings
              </NavLink>
            </>
          )}

          {/* Mobile Auth Links */}
          {!userRole ? (
            <>
              <NavLink 
                to="/login" 
                className={({ isActive }) => `mobile-nav-link auth-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                🔐 Login
              </NavLink>
              <NavLink 
                to="/signup" 
                className={({ isActive }) => `mobile-nav-link auth-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                ✨ Sign Up
              </NavLink>
            </>
          ) : (
            <div className="mobile-user-menu">
              <div className="mobile-user-welcome">👋 Welcome, {userRole}</div>
              <button 
                className="mobile-logout-btn"
                onClick={() => {
                  handleLogout();
                  closeMenu();
                }}
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default UnifiedNav;
