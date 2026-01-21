import React from 'react'
import { useNavigate } from 'react-router-dom'
import './SignUpChoice.css'

function SignUpChoice() {
  const navigate = useNavigate()

  return (
    <div className="signup-choice-page">
      <div className="signup-choice-card">
        <h1>Create your account</h1>
        <p>Choose your user type to continue</p>
        <div className="choice-buttons">
          <button className="btn btn-primary" onClick={() => navigate('/signup/customer')}>I'm a Customer</button>
          <button className="btn btn-secondary" onClick={() => navigate('/signup-sp')}>I'm a Service Provider</button>
        </div>
      </div>
    </div>
  )
}

export default SignUpChoice
