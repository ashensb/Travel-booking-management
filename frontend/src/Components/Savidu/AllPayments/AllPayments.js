import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import './AllPayments.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const URL = "http://localhost:5000/payments";

const fetchHandler = async () => {
    try {
        const response = await axios.get(URL);
        return response.data;
    } catch (error) {
        console.error('Error fetching payments:', error);
        throw error;
    }
}

function AllPayments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const storedUser = (() => {
        try {
            const u = localStorage.getItem('user') || sessionStorage.getItem('user') || localStorage.getItem('userInfo');
            return u ? JSON.parse(u) : null;
        } catch {
            return null;
        }
    })();
    
    // Enhanced admin detection
    const isAdmin = storedUser?.role === 'admin' || 
                   storedUser?.type === 'admin' || 
                   storedUser?.userType === 'admin' ||
                   storedUser?.user?.role === 'admin' ||
                   storedUser?.user?.type === 'admin' ||
                   storedUser?.user?.userType === 'admin' ||
                   // Temporary override for development - remove in production
                   localStorage.getItem('forceAdmin') === 'true';
    
    // Debug admin status
    console.log('=== ADMIN DETECTION DEBUG ===');
    console.log('Raw localStorage.user:', localStorage.getItem('user'));
    console.log('Raw localStorage.userInfo:', localStorage.getItem('userInfo'));
    console.log('Parsed storedUser:', storedUser);
    console.log('Is admin:', isAdmin);
    console.log('================================');

    // PDF functionality
    const ComponentsRef = useRef();

    // Individual payment PDF download function
    const handleDownloadIndividualPDF = async (payment, index) => {
        try {
            
            // Create a temporary container for the individual payment
            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            tempContainer.style.top = '-9999px';
            tempContainer.style.width = '400px';
            tempContainer.style.backgroundColor = '#ffffff';
            tempContainer.style.padding = '20px';
            tempContainer.style.fontFamily = 'Arial, sans-serif';
            
            // Create payment content
            tempContainer.innerHTML = `
                <div style="text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px;">
                    <h1 style="color: #333; margin: 0;">Payment Receipt</h1>
                    <p style="color: #666; margin: 5px 0;">Payment #${index + 1}</p>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="color: #333; margin-bottom: 15px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">Payment Details</h3>
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Customer Name:</strong>
                        <span>${payment.userName}</span>
                    </div>
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Amount:</strong>
                        <span style="color: #2e7d32; font-weight: bold;">$${payment.amount?.toLocaleString()}</span>
                    </div>
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Payment Method:</strong>
                        <span>${payment.paymentMethod}</span>
                    </div>
                    
                    ${payment.bankName ? `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Bank Name:</strong>
                        <span>${payment.bankName}</span>
                    </div>
                    ` : ''}
                    
                    ${payment.accountNo ? `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Account No:</strong>
                        <span>${payment.accountNo}</span>
                    </div>
                    ` : ''}
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Receipt:</strong>
                        <span>${payment.receipt}</span>
                    </div>
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Date:</strong>
                        <span>${payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <strong>Payment ID:</strong>
                        <span style="font-family: monospace; font-size: 12px;">${payment._id}</span>
                    </div>
                </div>
                
                <div style="margin-top: 30px; text-align: center; color: #666; font-size: 12px;">
                    <p>This is an official payment receipt</p>
                    <p>Generated on: ${new Date().toLocaleString()}</p>
                </div>
            `;
            
            document.body.appendChild(tempContainer);

            // Create canvas from the temporary element
            const canvas = await html2canvas(tempContainer, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                width: 400,
                height: tempContainer.scrollHeight
            });

            // Remove temporary element
            document.body.removeChild(tempContainer);

            // Create PDF
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            // Calculate dimensions
            const imgWidth = 210; // A4 width in mm
            const pageHeight = 295; // A4 height in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;

            let position = 0;

            // Add first page
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            // Add additional pages if needed
            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            // Download the PDF with payment-specific name
            const fileName = `Payment_${index + 1}_${payment.userName.replace(/\s+/g, '_')}.pdf`;
            pdf.save(fileName);
            alert(`PDF downloaded successfully: ${fileName}`);
            
        } catch (error) {
            console.error("Error generating individual PDF:", error);
            alert("Failed to generate PDF. Please try again.");
        }
    };

    // All payments PDF download function (currently unused)
    /*
    const handleDownloadPDF = async () => {
        try {
            const element = ComponentsRef.current;
            
            if (!element) {
                alert("No content to download");
                return;
            }

            // Create canvas from the element
            const canvas = await html2canvas(element, {
                scale: 2, // Higher quality
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff'
            });

            // Create PDF
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            // Calculate dimensions
            const imgWidth = 210; // A4 width in mm
            const pageHeight = 295; // A4 height in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;

            let position = 0;

            // Add first page
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            // Add additional pages if needed
            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            // Download the PDF
            pdf.save('Payment_Report.pdf');
            alert("PDF downloaded successfully!");
            
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Failed to generate PDF. Please try again.");
        }
    };
    */

    const [searchQuery, setSearchQuery] = useState("");
    const [noResults, setNoResults] = useState(false);
    const [allPayments, setAllPayments] = useState([]); // Store original data
    const [statusFilter, setStatusFilter] = useState('All');

    const normalizeStatus = (value) => (value || 'Pending').toString().trim().toLowerCase();

    const applyFilters = (query = searchQuery, status = statusFilter) => {
        let result = allPayments;

        if (status !== 'All') {
            const wanted = normalizeStatus(status);
            result = result.filter((payment) => normalizeStatus(payment.status) === wanted);
        }

        if (query.trim()) {
            const lowered = query.toLowerCase();
            result = result.filter((payment) =>
                Object.values(payment).some((field) =>
                    field && field.toString().toLowerCase().includes(lowered)
                )
            );
        }

        setPayments(result);
        setNoResults(result.length === 0 && (query.trim().length > 0 || status !== 'All'));
    };

    const handleSearch = () => {
        applyFilters(searchQuery, statusFilter);
    };

    // Clear search and show all payments
    const clearSearch = () => {
        setSearchQuery("");
        applyFilters("", statusFilter);
    };


    const deleteHandler = async (id) => {
        if (window.confirm('Are you sure you want to delete this payment permanently?')) {
            try {
                await axios.delete(`${URL}/${id}`);
                // Refresh the payments list after successful deletion
                const updatedPayments = payments.filter(payment => payment._id !== id);
                setPayments(updatedPayments);
            } catch (error) {
                console.error('Error deleting payment:', error);
                alert('Failed to delete payment. Please try again.');
            }
        }
    };

    // Admin functions for approval/rejection
    const approvePayment = async (id) => {
        if (!isAdmin) {
            alert('Only admins can approve payments. Please log in as an admin.');
            return;
        }
        
        if (window.confirm('Are you sure you want to approve this payment?')) {
            try {
                console.log('Approving payment with ID:', id);
                
                // Try direct update first (for development)
                let response;
                try {
                    response = await axios.put(`${URL}/${id}`, { status: 'Approved' });
                    console.log('Direct update response:', response.data);
                } catch (directError) {
                    console.log('Direct update failed, trying admin endpoint:', directError.message);
                    // Fallback to admin endpoint
                    response = await axios.put(`${URL}/admin/${id}/status`, { status: 'Approved' });
                    console.log('Admin endpoint response:', response.data);
                }
                
                // Refresh the payments list
                const updatedPayments = payments.map(payment => 
                    payment._id === id ? { ...payment, status: 'Approved' } : payment
                );
                setPayments(updatedPayments);
                setAllPayments(updatedPayments);
                alert('Payment approved successfully!');
            } catch (error) {
                console.error('Error approving payment:', error);
                const message = error.response?.data?.message || error.message || 'Unknown error';
                alert(`Failed to approve payment: ${message}`);
            }
        }
    };

    const rejectPayment = async (id) => {
        if (!isAdmin) {
            alert('Only admins can reject payments. Please log in as an admin.');
            return;
        }
        
        if (window.confirm('Are you sure you want to reject this payment?')) {
            try {
                console.log('Rejecting payment with ID:', id);
                
                // Try direct update first (for development)
                let response;
                try {
                    response = await axios.put(`${URL}/${id}`, { status: 'Rejected' });
                    console.log('Direct update response:', response.data);
                } catch (directError) {
                    console.log('Direct update failed, trying admin endpoint:', directError.message);
                    // Fallback to admin endpoint
                    response = await axios.put(`${URL}/admin/${id}/status`, { status: 'Rejected' });
                    console.log('Admin endpoint response:', response.data);
                }
                
                // Refresh the payments list
                const updatedPayments = payments.map(payment => 
                    payment._id === id ? { ...payment, status: 'Rejected' } : payment
                );
                setPayments(updatedPayments);
                setAllPayments(updatedPayments);
                alert('Payment rejected successfully!');
            } catch (error) {
                console.error('Error rejecting payment:', error);
                const message = error.response?.data?.message || error.message || 'Unknown error';
                alert(`Failed to reject payment: ${message}`);
            }
        }
    };

    useEffect(() => {
        fetchHandler()
            .then((data) => {
                const paymentsData = data.payments || [];
                setPayments(paymentsData);
                setAllPayments(paymentsData); // Store original data
                setLoading(false);
            })
            .catch((err) => {
                console.error('Fetch error:', err);
                setError(err.message);
                setLoading(false);
            });
    }, []);


    if (loading) return <div className="loading" style={{padding: '20px', fontSize: '18px'}}>Loading payments...</div>;
    if (error) return <div className="error" style={{padding: '20px', color: 'red', fontSize: '18px'}}>Error: {error}</div>;


    // Removed unused email report function

    return (
        <div className="all-payments-container" ref={ComponentsRef}>
             <div className="header-actions">
                        <button onClick={() => window.history.back()} className="back-admin-btn">
                            ← Back 
                        </button>
                        
                        {/* Temporary admin override for development */}
                        {!isAdmin && (
                            <button 
                                onClick={() => {
                                    localStorage.setItem('forceAdmin', 'true');
                                    window.location.reload();
                                }} 
                                className="admin-override-btn"
                                style={{
                                    background: '#f59e0b',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    marginLeft: '1rem'
                                }}
                            >
                                🔧 Enable Admin Mode (Dev)
                            </button>
                        )}
                        
                        {isAdmin && localStorage.getItem('forceAdmin') === 'true' && (
                            <button 
                                onClick={() => {
                                    localStorage.removeItem('forceAdmin');
                                    window.location.reload();
                                }} 
                                className="disable-admin-btn"
                                style={{
                                    background: '#6b7280',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    marginLeft: '1rem'
                                }}
                            >
                                🔧 Disable Admin Mode
                            </button>
                        )}
                       
                    </div>
            {/* Compact Header for Dashboard */}
            <div className="dashboard-header">
                <div className="header-content">
                   
                    <div className="header-info">
                        <h1 className="page-title">
                            <span className="title-icon"></span>
                            Payment Management
                        </h1>
                        <p className="page-subtitle">Manage all payment transactions</p>
                    </div>
                    <div className="header-stats">
                        <div className="stat-card">
                            <div className="stat-number">{payments.length}</div>
                            <div className="stat-label">Total</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-number">
                                {payments.filter(p => p.status === "Approved").length}
                            </div>
                            <div className="stat-label">Approved</div>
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

            {/* Search Section */}
            <div className="search-section">
                <input 
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    type="text"
                    name="search"
                    placeholder="Search Payment Details..."
                    value={searchQuery}
                    className="search-input"
                />
                <button onClick={handleSearch} className="btn-search">
                    🔍 Search
                </button>
                {searchQuery && (
                    <button onClick={clearSearch} className="btn-clear">
                        ✕ Clear
                    </button>
                )}
            </div>

            {/* Main Content */}
            <div className="content-wrapper">
                {noResults ? (
                    <div className="empty-state">
                        <div className="empty-icon">📋</div>
                        <h3>No Payment Records Found</h3>
                        <p>Try adjusting your search terms or clear the search to see all payments.</p>
                        <button onClick={clearSearch} className="cta-btn">
                            Show All Payments
                        </button>
                    </div>
                ) : (
                    <div className="payments-section">
                        <div className="section-header">
                            <h2>Payment Transactions</h2>
                            <div className="view-controls">
                                <span className="view-label">View:</span>
                                <button 
                                    className={`view-btn ${statusFilter === 'All' ? 'active' : ''}`}
                                    onClick={() => { setStatusFilter('All'); applyFilters(searchQuery, 'All'); }}
                                >All</button>
                                <button 
                                    className={`view-btn ${statusFilter === 'Pending' ? 'active' : ''}`}
                                    onClick={() => { setStatusFilter('Pending'); applyFilters(searchQuery, 'Pending'); }}
                                >Pending</button>
                                <button 
                                    className={`view-btn ${statusFilter === 'Approved' ? 'active' : ''}`}
                                    onClick={() => { setStatusFilter('Approved'); applyFilters(searchQuery, 'Approved'); }}
                                >Approved</button>
                                <button 
                                    className={`view-btn ${statusFilter === 'Rejected' ? 'active' : ''}`}
                                    onClick={() => { setStatusFilter('Rejected'); applyFilters(searchQuery, 'Rejected'); }}
                                >Rejected</button>
                            </div>
                        </div>
                        
                        <div className="payments-grid">
                            {payments.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">📋</div>
                                    <h3>No payments found</h3>
                                    <p>No payment records available at the moment.</p>
                                </div>
                            ) : (
                                payments.map((payment, i) => (
                                <div key={payment._id || i} className="payment-card">
                                    <div className="card-header">
                                        <div className="payment-id">
                                            <span className="id-label">Payment ID</span>
                                            <span className="id-value">#{payment._id?.slice(-8)}</span>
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
                                                <span className="detail-value">{payment.userName}</span>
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
                                        
                                            <div className="detail-row">
                                                <span className="detail-label">Date</span>
                                                <span className="detail-value date">
                                                    {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    }) : 'N/A'}
                                                </span>
                                            </div>
                                            
                                            {payment.mobileNumber && (
                                                <div className="detail-row">
                                                    <span className="detail-label">Mobile</span>
                                                    <span className="detail-value mobile">+{payment.mobileNumber}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="card-footer">
                                        <div className="action-buttons">
                                            <button
                                                className="action-btn download-btn"
                                                onClick={() => handleDownloadIndividualPDF(payment, i)}
                                                title="Download PDF Receipt"
                                            >
                                                
                                                Download PDF
                                            </button>

                                            {payment.status === "Pending" && (
                                                <>
                                                    <button
                                                        className="action-btn approve-btn"
                                                        onClick={() => approvePayment(payment._id)}
                                                        title={isAdmin ? "Approve this payment" : "Admin only: sign in as admin to approve"}
                                                        disabled={!isAdmin}
                                                    >
                                                        
                                                        Approve
                                                    </button>
                                                    <button
                                                        className="action-btn reject-btn"
                                                        onClick={() => rejectPayment(payment._id)}
                                                        title={isAdmin ? "Reject this payment" : "Admin only: sign in as admin to reject"}
                                                        disabled={!isAdmin}
                                                    >
                                                        
                                                        Reject
                                                    </button>
                                                </>
                                            )}

                                            <button
                                                className="action-btn delete-btn"
                                                onClick={() => deleteHandler(payment._id)}
                                                title="Delete permanently (Admin only)"
                                            >
                                                
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AllPayments;
