import React, { useState } from 'react';
import './SignUpCustomer.css';
import { useNavigate } from 'react-router-dom';

function SignUpCustomer() {
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    gmail: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Phone number validation function
  const validatePhoneNumber = (phoneNumber) => {
    // Remove all non-digit characters for validation
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    
    // Check if it's a valid length (7-15 digits internationally)
    if (cleanPhone.length < 7 || cleanPhone.length > 15) {
      return false;
    }
    
    // Additional check for valid phone format with optional country code
    const phoneRegex = /^(\+?94|0)?[0-9]{7,12}$/;
    return phoneRegex.test(phoneNumber.replace(/\s/g, ''));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    // Validate all required fields
    const requiredFields = {
      name: "Name",
      gmail: "Email",
      phoneNumber: "Phone number",
      password: "Password",
      confirmPassword: "Confirm password"
    };

    for (const [field, label] of Object.entries(requiredFields)) {
      if (!formData[field]?.trim()) {
        alert(`${label} is required.`);
        return;
      }
    }
    
    // Validate email format
    if (!formData.gmail.match(/^[A-Za-z0-9._%+-]+@gmail\.com$/)) {
      alert('Please enter a valid Gmail address.');
      return;
    }
    
    // Validate phone number
    if (!validatePhoneNumber(formData.phoneNumber)) {
      alert('Please enter a valid phone number (7-15 digits). For Sri Lanka, use +94, 0, or direct number format.');
      return;
    }
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }

    // Validate password length and complexity
    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters long!');
      return;
    }

    setLoading(true);

    // First check if the server is accessible
    try {
      const serverCheck = await fetch('http://localhost:5000');
      if (!serverCheck.ok) {
        throw new Error('Server is not responding properly');
      }
    } catch (error) {
      alert('Cannot connect to server. Please make sure the backend server is running.');
      setLoading(false);
      return;
    }

    fetch('http://localhost:5000/users', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: formData.name,
        gmail: formData.gmail,
        phoneNumber: formData.phoneNumber,
        password: formData.password
      })
    })
      .then(async (res) => {
        let payload;
        try {
          const contentType = res.headers.get('content-type') || '';
          payload = contentType.includes('application/json') ? await res.json() : { message: await res.text() };
        } catch (e) {
          console.error('Error parsing response:', e);
          throw new Error('Server response was not in the expected format');
        }

        if (!res.ok) {
          console.error('Server error response:', payload);
          const serverMsg = payload?.message || 'Request failed';
          const missing = payload?.missing ? 
            `\nMissing fields: ${Object.keys(payload.missing).filter(k => payload.missing[k]).join(', ')}` : '';
          throw new Error(`${serverMsg}${missing}`);
        }

        if (!payload || (!payload.user && !payload.users)) {
          throw new Error('Invalid response from server');
        }

        return payload;
      })
      .then((data) => {
        console.log('Signup response:', data);
        
        // Clear form data
        setFormData({ name: '', phoneNumber: '', gmail: '', password: '', confirmPassword: '' });
        
        if (data.user) {
          // Store user info
          try {
            localStorage.setItem('userInfo', JSON.stringify({
              type: 'customer',
              user: data.user
            }));
            if (data.user?._id) localStorage.setItem('userId', String(data.user._id));
            localStorage.setItem('userRole', 'customer');
          } catch (error) {
            console.error('Failed to store user data:', error);
          }
          
          const successMessage = `Welcome ${data.user.name}! Your account has been created successfully.`;
          alert(successMessage);
        } else {
          alert('Sign up successful!');
          try { 
            localStorage.setItem('userRole', 'customer');
          } catch(error) {
            console.error('Failed to store user role:', error);
          }
        }
        
        // Redirect to main home page
        navigate('/mainhome');
      })
      .catch((err) => {
        console.error('Signup error:', err);
        let errorMessage = 'Sign up failed. ';

        if (err.message) {
          if (err.message.includes('Failed to fetch') || err.message.includes('connect')) {
            errorMessage = 'Unable to connect to the server. Please check if the server is running and your internet connection.';
          } else if (err.message.includes('already exists')) {
            errorMessage = 'A user with this email already exists. Please try logging in or use a different email.';
          } else if (err.message.includes('validation')) {
            errorMessage = 'Please check all required fields and try again.';
          } else if (err.message.includes('Missing fields')) {
            errorMessage = err.message;  // Use the detailed missing fields message
          } else if (err.message.includes('not in the expected format')) {
            errorMessage = 'The server response was invalid. Please try again or contact support if the problem persists.';
          } else {
            errorMessage = err.message;  // Use the error message from the server
          }
        } else {
          errorMessage = 'An unexpected error occurred. Please try again later.';
        }

        alert(errorMessage);
        
        // Log additional debug information
        if (err.response) {
          console.error('Response status:', err.response.status);
          console.error('Response headers:', err.response.headers);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="signup-customer-page">
      <div className="signup-customer-container">
        <div className="signup-customer-header">
          <h1>Sign Up as Customer</h1>
          <p>Join Taprobane Travels to explore amazing destinations.</p>
        </div>
        <form onSubmit={handleSubmit} className="signup-customer-form">
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number</label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="e.g., +94771234567, 0771234567, or 771234567"
              required
              pattern="^(\+94|0)?[0-9]{7,12}$"
              title="Enter a valid phone number (7-15 digits). Sri Lanka: +94, 0, or direct number format"
            />
          </div>

          <div className="form-group">
            <label htmlFor="gmail">Gmail</label>
            <input
              id="gmail"
              name="gmail"
              type="email"
              value={formData.gmail}
              onChange={handleChange}
              placeholder="example@gmail.com"
              required
              pattern={"^[A-Za-z0-9._%+-]+@gmail\\.com$"}
              title="Use a valid @gmail.com address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              minLength="6"
              title="Password must be at least 6 characters long"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              minLength="6"
              title="Please confirm your password"
            />
          </div>

          <div className="actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/login')}>
              Already have an account? Log In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SignUpCustomer;