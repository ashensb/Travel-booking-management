import React, { useState } from 'react'
import './SignUpSP.css'
import { useNavigate } from 'react-router-dom'

function SignUpSP() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    category: '',
    businessName: '',
    gmail: '',
    contact: '',
    password: '',
    confirmPassword: ''
  })

  const [documents, setDocuments] = useState([])
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFiles = (event) => {
    const files = Array.from(event.target.files || [])
    setDocuments(files)
  }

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
    event.preventDefault()
    
    // Validate phone number
    if (!validatePhoneNumber(formData.contact)) {
      alert('Please enter a valid phone number (7-15 digits). For Sri Lanka, use +94, 0, or direct number format.')
      return
    }
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match!')
      return
    }

    // Validate password length
    if (formData.password.length < 6) {
      alert('Password must be at least 6 characters long!')
      return
    }

    setSubmitting(true)
    
    try {
      // Prepare the data for backend submission
      const serviceProviderData = {
        name: formData.businessName,
        gmail: formData.gmail,
        phoneNumber: formData.contact,
        serviceType: formData.category,
        location: 'Not specified', // Default location, can be updated later
        category: formData.category,
        password: formData.password
      }

      console.log('Submitting service provider data:', serviceProviderData)

      // Send data to backend API
      const response = await fetch('http://localhost:5000/service-providers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceProviderData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Failed to register service provider')
      }

      const result = await response.json()
      console.log('Service provider registered successfully:', result)
      console.log('autoLogin:', result.autoLogin);
      console.log('serviceProvider:', result.serviceProvider);

      if (result.serviceProvider) {
        // If created, check status
        const sp = result.serviceProvider
        if (sp.status && sp.status === 'pending') {
          alert(`Thank you ${sp.name}. Your ${sp.category} account has been submitted and is pending admin approval. You will be notified once approved.`)
          // Clear form but do not auto-login
          setFormData({ category: '', businessName: '', gmail: '', contact: '', password: '', confirmPassword: '' })
          setDocuments([])
          navigate('/login')
        } else if (result.autoLogin && sp) {
          // Fallback if backend returns autoLogin true (legacy behavior)
          localStorage.setItem('userInfo', JSON.stringify({ type: 'service-provider', user: sp, category: sp.category }))
          alert(`Welcome ${sp.name}! Your ${sp.category} service has been registered successfully.`)
          const category = sp.category
          if (category === 'Guide') navigate('/ProfileGuide')
          else if (category === 'Hotel') navigate('/ProfileHotel')
          else if (category === 'Vehicle Provider') navigate('/ProfileVehicle')
          else if (category === 'Driver') navigate('/ProfileDriver')
          else if (category === 'Restaurant') navigate('/ProfileRestaurant')
        } else {
          alert('Service Provider registered successfully! Please wait for admin approval before logging in.')
          setFormData({ category: '', businessName: '', gmail: '', contact: '', password: '', confirmPassword: '' })
          setDocuments([])
          navigate('/login')
        }
      } else {
        alert('Service Provider registered successfully! You can now login.')
        setFormData({ category: '', businessName: '', gmail: '', contact: '', password: '', confirmPassword: '' })
        setDocuments([])
      }
      
    } catch (error) {
      console.error('Registration error:', error)
      alert('Registration failed: ' + error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="signupsp-page">
      <div className="signupsp-container">
        <div className="signupsp-header">
          <h1>Service Provider Signup</h1>
          <p>Register your business to reach more customers</p>
        </div>

        <form className="signupsp-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Select your service</option>
              <option value="Hotel">Hotel</option>
              <option value="Driver">Driver</option>
              <option value="Guide">Guide</option>
              <option value="Vehicle Provider">Vehicle provider</option>
              <option value="Restaurant">Restaurant</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="businessName">Business name</label>
            <input
              id="businessName"
              name="businessName"
              type="text"
              value={formData.businessName}
              onChange={handleChange}
              placeholder="Enter your business name"
              required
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
            <label htmlFor="contact">Contact Number</label>
            <input
              id="contact"
              name="contact"
              type="tel"
              value={formData.contact}
              onChange={handleChange}
              placeholder="e.g., +94771234567, 0771234567, or 771234567"
              required
              pattern="^(\+94|0)?[0-9]{7,12}$"
              title="Enter a valid phone number (7-15 digits). Sri Lanka: +94, 0, or direct number format"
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

          <div className="form-group">
            <label htmlFor="documents">Business documents</label>
            <input
              id="documents"
              name="documents"
              type="file"
              onChange={handleFiles}
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
            />
            {documents.length > 0 && (
              <ul className="file-list">
                {documents.map((f, idx) => (
                  <li key={idx}>{f.name}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => { setFormData({ category: '', businessName: '', gmail: '', contact: '', password: '', confirmPassword: '' }); setDocuments([]) }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SignUpSP