import React from 'react';
import { FaFacebook, FaInstagram } from 'react-icons/fa';
import { useNavigate } from "react-router-dom";

// Fallback hosted image to avoid missing local asset errors
const HomeB = 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?q=80&w=1920&auto=format&fit=crop';

function Home() {
  const navigate = useNavigate();

  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: '#f9fafb',
    fontFamily: 'Arial, sans-serif'
  };

  // Hero background (full screen image)
  const heroStyle = {
    height: '100vh', 
    backgroundImage: `url(${HomeB})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    textAlign: 'center',
    flexDirection: 'column',
    padding: '20px'
  };

  const titleStyle = {
    fontSize: '48px',
    fontWeight: 'bold',
    textShadow: '2px 2px 8px rgba(0,0,0,0.6)',
    marginBottom: '10px'
  };

  const subtitleStyle = {
    fontSize: '18px',
    textShadow: '1px 1px 4px rgba(0,0,0,0.5)',
    maxWidth: '600px'
  };

  // Section for buttons
  const sectionStyle = {
    minHeight: '60vh',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '20px',
    background: '#fff',
    flexWrap: 'wrap'
  };

  const buttonBase = {
    padding: '14px 28px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '16px',
    transition: '0.3s ease'
  };

  const signUpBtn = { ...buttonBase, background: '#1a73e8', color: '#fff' };
  const loginBtn = { ...buttonBase, background: '#f1f3f4', color: '#1f2937' };
  const exploreBtn = { ...buttonBase, background: '#ffca28', color: '#4e342e' };

  // Footer style
  const footerStyle = {
    padding: '20px',
    background: '#1a237e',
    color: '#fff',
    display: 'flex',
    justifyContent: 'center',
    gap: '24px',
    alignItems: 'center'
  };

  const iconStyle = {
    fontSize: '24px',
    cursor: 'pointer',
    transition: '0.3s'
  };

  return (
    <div style={containerStyle}>
      {/* Hero Section */}
      <div style={heroStyle}>
        <h1 style={titleStyle}>Welcome to Taprobane Travels</h1>
        <p style={subtitleStyle}>
          Discover Sri Lanka’s beauty. Sign up, log in, or start exploring right away!
        </p>
      </div>

      {/* Buttons Section (after scroll) */}
      <div style={sectionStyle}>
        <button style={signUpBtn} onClick={() => navigate("/signup")}>Sign Up</button>
        <button style={loginBtn} onClick={() => navigate("/login")}>Log In</button>
        <button style={exploreBtn} onClick={() => navigate("/explore")}>Explore</button>
      </div>

      {/* Footer Section */}
      <footer style={footerStyle}>
        <FaInstagram style={iconStyle} />
        <FaFacebook style={iconStyle} />
      </footer>
    </div>
  );
}

export default Home;
