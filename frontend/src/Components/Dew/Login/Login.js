import React, { useState } from 'react'
import './Login.css'
import { useNavigate } from 'react-router-dom'

function Login() {
  const [formData, setFormData] = useState({
    gmail: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const authenticateUser = async (gmail, password) => {
    try {
      // Try to authenticate as admin first
      try {
        const adminResponse = await fetch('http://localhost:5000/admins/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gmail, password })
        })

        if (adminResponse.ok) {
          const adminData = await adminResponse.json()
          return { type: 'admin', user: adminData.admin }
        }
      } catch (error) {
        console.log('Admin login failed, trying other methods:', error)
      }

      // Try to authenticate as customer
      const customerResponse = await fetch('http://localhost:5000/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gmail, password })
      })

      if (customerResponse.ok) {
        const customerData = await customerResponse.json()
        return { type: 'customer', user: customerData.user }
      }

      // If customer login fails, try service provider
      const spResponse = await fetch('http://localhost:5000/service-providers/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gmail, password })
      })

      if (spResponse.ok) {
        const spData = await spResponse.json()
        return { 
          type: 'service-provider', 
          user: spData.serviceProvider,
          category: spData.serviceProvider.category
        }
      } else if (spResponse.status === 403) {
        const err = await spResponse.json().catch(() => ({ message: 'Account pending approval' }))
        throw new Error(err.message || 'Account pending approval')
      }

      // If both fail, check if it's a network error or authentication error
      if (!customerResponse.ok && !spResponse.ok) {
        const customerError = await customerResponse.json().catch(() => null)
        const spError = await spResponse.json().catch(() => null)
        
        // If both return "not found", the user doesn't exist
        if (customerError?.message === 'User not found' && spError?.message === 'Service provider not found') {
          throw new Error('User not found. Please check your email address.')
        }
        
        // If one returns invalid password, it's a password issue
        if (customerError?.message === 'Invalid password' || spError?.message === 'Invalid password') {
          throw new Error('Invalid password. Please try again.')
        }
      }

      return null // No authentication successful
    } catch (error) {
      console.error('Authentication error:', error)
      throw error // Re-throw to be handled by the calling function
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)

    try {
      const authResult = await authenticateUser(formData.gmail, formData.password)
      
      if (authResult) {
        const { type, user, category } = authResult
        
        // Store user info in localStorage for session management
        localStorage.setItem('userInfo', JSON.stringify({ type, user, category }))
        localStorage.setItem('userRole', type)
        
        alert(`Login successful! Welcome ${type === 'admin' ? 'Admin' : type === 'customer' ? user.name : `${user.name} (${category})`}!`)
        
        // Redirect based on user type and category
        if (type === 'admin') {
          navigate('/admin')
        } else if (type === 'customer') {
          navigate('/mainhome')
        } else if (type === 'service-provider') {
          // Redirect to specific profile based on category
          if (category === 'Guide') {
            navigate('/ProfileGuide')
          } else if (category === 'Hotel') {
            navigate('/ProfileHotel')
          } else if (category === 'Vehicle Provider') {
            navigate('/ProfileVehicle')
          } else if (category === 'Driver') {
            navigate('/ProfileDriver')
          } else if (category === 'Restaurant') {
            navigate('/ProfileRestaurant')
          } else {
            console.error('Unknown category:', category)
            alert('Unknown service provider category. Please contact support.')
          }
        }
      } else {
        alert('Login failed. Invalid email or password.')
      }
    } catch (error) {
      console.error('Login error:', error)
      // Show specific error message if available, otherwise show generic message
      alert(error.message || 'Login failed. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <h1>Welcome Back!</h1>
          <p>Sign in to continue your journey with Taprobane Travels.</p>
          <div className="login-credentials">
            <p><strong>Login Instructions:</strong></p>
            <p>• Use the email and password you created during signup</p>
            <p>• Test credentials: savidu@gmail.com / 200374</p>
            <p>• Admin access: admin@gmail.com / 1234</p>
            <p>• New users: Create an account using the Sign Up button below</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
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
              pattern={"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"}
              title="Use a valid email address"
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
            />
          </div>

         
            <button type="submit" className="login" disabled={loading}>
              {loading ? 'Logging In...' : 'Log In'}
            </button>
            <button type="button" className="signUp" onClick={() => navigate('/signup')}>
              Don't have an account? Sign Up
            </button>
          
        </form>
      </div>
    </div>
  )
}

export default Login