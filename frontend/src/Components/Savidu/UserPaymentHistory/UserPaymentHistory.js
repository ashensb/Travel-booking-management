import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./UserPaymentHistory.css";

const API_URL = "http://localhost:5000/payments";

function UserPaymentHistory() {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const ComponentsRef = useRef();

  // Get user info from localStorage
  const storedUserInfo = localStorage.getItem("userInfo");
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    // Check if user is logged in
    if (!storedUserInfo) {
      alert('Please log in to view your payment history.');
      navigate('/login');
      return;
    }

    try {
      const parsedUserInfo = JSON.parse(storedUserInfo);
      setUserInfo(parsedUserInfo);
      
      // Get the actual user ID from userInfo or localStorage
      const actualUserId = userId || parsedUserInfo.user?._id;
      
      if (!actualUserId) {
        alert('User ID not found. Please log in again.');
        navigate('/login');
        return;
      }

      const fetchUserPayments = async () => {
        try {
          console.log('=== FETCHING PAYMENTS FOR USER ===');
          console.log('User ID:', actualUserId);
          console.log('User Name:', parsedUserInfo.user?.name);
          
          // Pass userName as a fallback filter for legacy records that may not have the same userId
          const encodedName = encodeURIComponent(parsedUserInfo.user?.name || '');
          const res = await axios.get(`${API_URL}/user/${actualUserId}?userName=${encodedName}`);
          const userPayments = res.data.payments || [];
          
          console.log('Payments found:', userPayments.length);
          console.log('Payments data:', userPayments);
          
          setPayments(userPayments);
        } catch (err) {
          console.error('Error fetching payments:', err);
          setError("Failed to fetch payments: " + (err.response?.data?.message || err.message));
        } finally {
          setLoading(false);
        }
      };
      
      fetchUserPayments();
    } catch (error) {
      console.error('Error parsing user info:', error);
      alert('Invalid user session. Please log in again.');
      navigate('/login');
    }
  }, [userId, storedUserInfo, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    alert('Logged out successfully!');
    navigate('/');
  };

  // delete payment (only if status is Pending)
  const deleteHandler = async (id) => {
    const payment = payments.find(p => p._id === id);
    
    if (payment.status !== "Pending") {
      alert("Cannot delete payment. Status is not Pending.");
      return;
    }
    
    if (window.confirm("Delete this payment?")) {
      try {
        await axios.delete(`${API_URL}/user/${id}`);
        const updated = payments.filter((p) => p._id !== id);
        setPayments(updated);
        alert("Payment deleted successfully!");
      } catch (err) {
        console.error("Error deleting payment:", err);
        alert("Failed to delete payment. Please try again.");
      }
    }
  };

  // download PDF for one payment
  const handleDownloadIndividualPDF = async (payment, index) => {
    try {
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "absolute";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "-9999px";
      tempContainer.style.width = "500px";
      tempContainer.style.backgroundColor = "#fff";
      tempContainer.style.padding = "20px";
      tempContainer.style.fontFamily = "Arial, sans-serif";
      tempContainer.style.border = "1px solid #ddd";
      tempContainer.style.borderRadius = "10px";
      tempContainer.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)";
  
      tempContainer.innerHTML = `
        <div style="text-align:center; border-bottom:2px solid #4a90e2; padding-bottom:10px; margin-bottom:20px;">
          <h1 style="color:#4a90e2; margin:0;">Payment Receipt</h1>
          <p style="margin:5px 0; color:#777; font-size:14px;">Generated on: ${new Date().toLocaleDateString()}</p>
        </div>
  
        <div style="margin-bottom:15px;">
          <h3 style="margin:0; color:#333;">Payment Details</h3>
          <hr style="border:0; border-top:1px solid #eee; margin:8px 0;" />
          <p><strong>Payment ID:</strong> ${payment._id}</p>
          <p><strong>User Name:</strong> ${payment.userName || "-"}</p>
          <p><strong>Amount:</strong> <span style="color:#27ae60; font-weight:bold;">$${payment.amount}</span></p>
          <p><strong>Method:</strong> ${payment.paymentMethod}</p>
          <p><strong>Status:</strong> <span style="font-weight:bold; color:${
            payment.status === "Completed"
              ? "green"
              : payment.status === "Pending"
              ? "orange"
              : "red"
          }">${payment.status || "Unknown"}</span></p>
        </div>
  
        <div style="margin-bottom:15px;">
          <h3 style="margin:0; color:#333;">Bank Information</h3>
          <hr style="border:0; border-top:1px solid #eee; margin:8px 0;" />
          <p><strong>Bank:</strong> ${payment.bankName || "-"}</p>
          <p><strong>Account No:</strong> ${payment.accountNo || "-"}</p>
          <p><strong>Mobile:</strong> ${payment.mobileNumber ? "+" + payment.mobileNumber : "-"}</p>
        </div>
  
        <div style="margin-bottom:15px;">
          <h3 style="margin:0; color:#333;">Receipt Info</h3>
          <hr style="border:0; border-top:1px solid #eee; margin:8px 0;" />
          <p><strong>Receipt No:</strong> ${payment.receipt || "-"}</p>
          <p><strong>Date:</strong> ${
            payment.createdAt
              ? new Date(payment.createdAt).toLocaleDateString()
              : "N/A"
          }</p>
        </div>
  
        <div style="text-align:center; margin-top:30px; padding-top:10px; border-top:2px solid #4a90e2;">
          <p style="color:#555; font-size:13px;">Thank you for your payment 🙏</p>
          <p style="font-size:12px; color:#aaa;">This is a system generated receipt</p>
        </div>
      `;
  
      document.body.appendChild(tempContainer);
  
      const canvas = await html2canvas(tempContainer, { scale: 2 });
      document.body.removeChild(tempContainer);
  
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
  
      const fileName = `Payment_${index + 1}_${payment.userName?.replace(/\s+/g, "_") || "Unknown"}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error("Error generating PDF", err);
      alert("Failed to download PDF");
    }
  };
  

  if (loading) return (
    <div className="user-payments-container">
      <div className="loading">
        <div className="loading-spinner"></div>
        <h3>Loading your payments...</h3>
        <p>Please wait while we fetch your payment history</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="user-payments-container">
      <div className="error">
        <div className="error-icon">⚠️</div>
        <h3>Something went wrong</h3>
        <p>{error}</p>
        <button 
          className="cta-btn" 
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    </div>
  );

  return (
    <div className="user-payments-container" ref={ComponentsRef}>
        <div className="header-actions">
          <Link to="/" className="back-btn">
            
            Back to Home
          </Link>
          
        </div>
      {/* Professional Header */}
      <div className="page-header">
        <div className="header-content">
            <div className="header-info">
              <h1 className="page-title">
                <span className="title-icon"></span>
                {userInfo?.user?.name ? `${userInfo.user.name}'s Payment History` : 'My Payment History'}
              </h1>
              <p className="page-subtitle">
                {userInfo?.user?.name 
                  ? `Track and manage ${userInfo.user.name}'s payment transactions`
                  : 'Track and manage your payment transactions'
                }
              </p>
            </div>
          <div className="header-stats">
            <div className="stat-card">
              <div className="stat-number">{payments.length}</div>
              <div className="stat-label">Total </div>
            </div>
            <div className="stat-card">
              <div className="stat-number">
                {payments.filter(p => p.status === "Approved").length}
              </div>
              <div className="stat-label">Successful</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">
                {payments.filter(p => p.status === "Pending").length}
              </div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
        </div>
        
      </div>
     

      {/* Main Content */}
      <div className="content-wrapper">
        {payments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No Payment Records Found</h3>
              <p>
                {userInfo?.user?.name 
                  ? `${userInfo.user.name} hasn't made any payments yet. Start by creating your first payment.`
                  : "You haven't made any payments yet. Start by creating your first payment."
                }
              </p>
              <Link to="/" className="cta-btn">
                Make a Payment
              </Link>
            </div>
        ) : (
          <div className="payments-section">
            <div className="section-header">
              <h2>Payment Transactions</h2>
              <div className="view-controls">
                <span className="view-label">View:</span>
                <button className="view-btn active">All</button>
                <button className="view-btn">Pending</button>
                <button className="view-btn">Approved</button>
              </div>
            </div>
            
            <div className="payments-grid">
              {payments.map((payment, index) => (
                <div key={payment._id} className="payment-card">
                  <div className="card-header">
                    <div className="payment-id">
                      <span className="id-label">Payment ID</span>
                      <span className="id-value">#{payment._id.slice(-8)}</span>
                    </div>
                    <div className={`status-badge status-${payment.status?.toLowerCase() || 'pending'}`}>
                      {payment.status === "Pending" && "⏳ Pending"}
                      {payment.status === "Approved" && "✅ Approved"}
                      {payment.status === "Rejected" && "❌ Rejected"}
                    </div>
                  </div>

                  <div className="card-body">
                    <div className="payment-details">
                      <div className="detail-row">
                        <span className="detail-label">User Name</span>
                        <span className="detail-value">{payment.userName || "-"}</span>
                      </div>
                      
                      <div className="detail-row amount-row">
                        <span className="detail-label">Amount</span>
                        <span className="detail-value amount">${payment.amount?.toLocaleString()}</span>
                      </div>
                      
                      <div className="detail-row">
                        <span className="detail-label">Payment Method</span>
                        <span className="detail-value method">{payment.paymentMethod}</span>
                      </div>
                      
                      {payment.bankName && (
                        <div className="detail-row">
                          <span className="detail-label">Bank Name</span>
                          <span className="detail-value">{payment.bankName}</span>
                        </div>
                      )}
                      
                      {payment.accountNo && (
                        <div className="detail-row">
                          <span className="detail-label">Account No</span>
                          <span className="detail-value account">{payment.accountNo}</span>
                        </div>
                      )}
                      
                      <div className="detail-row">
                        <span className="detail-label">Date</span>
                        <span className="detail-value date">
                          {payment.createdAt
                            ? new Date(payment.createdAt).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })
                            : "N/A"}
                        </span>
                      </div>
                      
                      {payment.mobileNumber && (
                        <div className="detail-row">
                          <span className="detail-label">Mobile</span>
                          <span className="detail-value mobile">+{payment.mobileNumber}</span>
                        </div>
                      )}
                      
                      {payment.receipt && (
                        <div className="detail-row">
                          <span className="detail-label">Receipt</span>
                          <div className="receipt-container">
                            <span className="detail-value receipt">{payment.receipt}</span>
                            {payment.receipt.match(/\.(jpg|jpeg|png|gif|webp)$/i) && (
                              <img 
                                src={`http://localhost:5000/uploads/${payment.receipt}`} 
                                alt="Receipt" 
                                className="receipt-image"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                }}
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="card-footer">
                    <div className="action-buttons">
                      <button
                        className="dwnbtn"
                        onClick={() => handleDownloadIndividualPDF(payment, index)}
                        title="Download PDF Receipt"
                      >
                        
                        Download PDF
                      </button>

                      {payment.status === "Pending" && (
                        <>
                          <Link 
                            to={`/updatePayment/${payment._id}`} 
                            state={{ from: '/userPaymentHistory' }}
                            className="dwnbtn2"
                            title="Update Payment"
                          >
                            
                            Update
                          </Link>
                          <button
                            className="deleteB"
                            onClick={() => deleteHandler(payment._id)}
                            title="Delete Payment"
                          >
                            
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserPaymentHistory;
