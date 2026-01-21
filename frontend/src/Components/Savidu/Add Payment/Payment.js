import React from 'react'
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Payment.css';

const URL = "http://localhost:5000/payments";

function Payment(props) {
  const {_id,userName, amount, paymentMethod, bankName, accountNo, receipt} = props.payment;

  const history = useNavigate();

  const deleteHandler = async()=>{
    await axios.delete(`${URL}/${_id}`)
    .then(res=>res.data)
    .then(() =>history("/"))
    .then(() => history("/AllPayments"))
  }


  return (
    <div className="payment-detail-container">
      {/* Professional Header */}
      <div className="payment-header">
        <div className="header-content">
          <div className="payment-title">
            <h1 className="title">
              <span className="title-icon">💳</span>
              Payment Details
            </h1>
            <p className="subtitle">Complete payment information and actions</p>
          </div>
          <div className="payment-id-badge">
            <span className="id-label">Payment ID</span>
            <span className="id-value">#{_id?.slice(-8)}</span>
          </div>
        </div>
      </div>

      {/* Professional Content */}
      <div className="payment-content">
        <div className="payment-card">
          <div className="card-header">
            <h2 className="card-title">Payment Information</h2>
            <div className="status-indicator">
              <span className="status-dot"></span>
              <span className="status-text">Active</span>
            </div>
          </div>

          <div className="card-body">
            <div className="info-grid">
              <div className="info-item">
                <div className="info-label">
                  <span className="label-icon">👤</span>
                  User Name
                </div>
                <div className="info-value">{userName}</div>
              </div>

              <div className="info-item amount-item">
                <div className="info-label">
                  <span className="label-icon">💰</span>
                  Amount
                </div>
                <div className="info-value amount">${amount?.toLocaleString()}</div>
              </div>

              <div className="info-item">
                <div className="info-label">
                  <span className="label-icon">💳</span>
                  Payment Method
                </div>
                <div className="info-value method">{paymentMethod}</div>
              </div>

              {bankName && (
                <div className="info-item">
                  <div className="info-label">
                    <span className="label-icon">🏛️</span>
                    Bank Name
                  </div>
                  <div className="info-value">{bankName}</div>
                </div>
              )}

              {accountNo && (
                <div className="info-item">
                  <div className="info-label">
                    <span className="label-icon">🔢</span>
                    Account Number
                  </div>
                  <div className="info-value account">{accountNo}</div>
                </div>
              )}

              <div className="info-item">
                <div className="info-label">
                  <span className="label-icon">📄</span>
                  Receipt
                </div>
                <div className="info-value receipt">
                  {receipt ? (
                    <div className="receipt-container">
                      <span className="receipt-name">{receipt}</span>
                      {receipt.match(/\.(jpg|jpeg|png|gif|webp)$/i) && (
                        <img 
                          src={`http://localhost:5000/uploads/${receipt}`} 
                          alt="Receipt" 
                          className="receipt-image"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                  ) : (
                    <span className="no-receipt">No receipt uploaded</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card-footer">
            <div className="action-buttons">
              <Link to={`/allPayments/${_id}`} className="btn btn-primary">
                <span className="btn-icon">✏️</span>
                Update Payment
              </Link>
              <button onClick={deleteHandler} className="btn btn-error">
                <span className="btn-icon">🗑️</span>
                Delete Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Payment