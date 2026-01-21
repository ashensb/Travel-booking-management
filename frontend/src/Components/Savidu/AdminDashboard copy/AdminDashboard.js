import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeDashboard, setActiveDashboard] = useState('main'); // 'main', 'payment'
  const navigate = useNavigate();

  const URL = "http://localhost:5000/payments";

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await axios.get(URL);
        setPayments(response.data.payments || []);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  // Calculate statistics
  const totalAmount = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
  const totalPayments = payments.length;
  const approvedPayments = payments.filter(p => p.status === "Approved").length;
  const pendingPayments = payments.filter(p => p.status === "Pending").length;
  const rejectedPayments = payments.filter(p => p.status === "Rejected").length;

  // Handle dashboard navigation
  const handleDashboardClick = (dashboardType) => {
    setActiveDashboard(dashboardType);
  };

  const handleBackToMain = () => {
    setActiveDashboard('main');
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userId');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('userId');
    } catch {}
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <div>Loading admin dashboard...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <div>Error loading dashboard: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">Admin Panel</h2>
        <ul className="menu">
          {activeDashboard === 'payment' ? (
            <>
              <li onClick={handleBackToMain} style={{ cursor: 'pointer' }}>← Back to Main</li>
              <li className="menu-divider">Payment Management</li>
              <li><Link to="/allPayments" style={{ color: 'inherit', textDecoration: 'none' }}>📊 All Payments</Link></li>
            
            </>
          ) : (
            <>
              <li onClick={() => setActiveDashboard('main')} style={{ cursor: 'pointer' }}>🏠 Main Dashboard</li>
              <li className="menu-divider">Management Categories</li>
              <li onClick={() => handleDashboardClick('payment')} style={{ cursor: 'pointer' }}>💳 Payment Dashboard</li>
              <li className="coming-soon">📦 Package Dashboard <span className="badge">Soon</span></li>
              <li className="coming-soon">💬 Feedback Dashboard <span className="badge">Soon</span></li>
              <li className="coming-soon">📅 Booking Dashboard <span className="badge">Soon</span></li>
              <li className="coming-soon">👤 User Profile Dashboard <span className="badge">Soon</span></li>
             
             
            </>
          )}
        </ul>
        <div className="profile">
          <img
            src="https://via.placeholder.com/40"
            alt="profile"
            className="avatar"
          />
          <p>Admin User</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">
        <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1>{activeDashboard === 'payment' ? 'Payment Management Dashboard' : 'Admin Management Dashboard'}</h1>
          <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
        </header>

        {activeDashboard === 'main' ? (
          <>
            {/* Dashboard Categories */}
            <section className="dashboard-categories">
              <h2>Management Categories</h2>
              <div className="category-grid">
                <div onClick={() => handleDashboardClick('payment')} className="category-card payment-card" style={{ cursor: 'pointer' }}>
                  <div className="category-icon">💳</div>
                  <h3>Payment Dashboard</h3>
                  <p>Manage all payment transactions, approve/reject payments, and view payment analytics</p>
                  <div className="category-stats">
                    <span>Total: {totalPayments}</span>
                    <span>Revenue: ${totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="category-status active">Active</div>
                </div>

                <div className="category-card coming-soon-card">
                  <div className="category-icon">📦</div>
                  <h3>Package Dashboard</h3>
                  <p>Manage service packages, pricing, and package analytics</p>
                  <div className="category-status coming-soon">Coming Soon</div>
                </div>

                <div className="category-card coming-soon-card">
                  <div className="category-icon">💬</div>
                  <h3>Feedback Dashboard</h3>
                  <p>View customer feedback, ratings, and manage reviews</p>
                  <div className="category-status coming-soon">Coming Soon</div>
                </div>

                <div className="category-card coming-soon-card">
                  <div className="category-icon">📅</div>
                  <h3>Booking Dashboard</h3>
                  <p>Manage appointments, bookings, and scheduling</p>
                  <div className="category-status coming-soon">Coming Soon</div>
                </div>

                <div className="category-card coming-soon-card">
                  <div className="category-icon">👤</div>
                  <h3>User Profile Dashboard</h3>
                  <p>Manage user accounts, profiles, and user analytics</p>
                  <div className="category-status coming-soon">Coming Soon</div>
                </div>
              </div>
            </section>

          </>
        ) : (
          <>
            {/* Payment Dashboard Content */}
            <section className="stats">
              <div className="stat-card blue">
                <h3>Total Revenue</h3>
                <p>${totalAmount.toLocaleString()}</p>
                <small>From {totalPayments} payments</small>
              </div>
              <div className="stat-card pink">
                <h3>Total Payments</h3>
                <p>{totalPayments}</p>
                <small>All payment records</small>
              </div>
              <div className="stat-card green">
                <h3>Approved Payments</h3>
                <p>{approvedPayments}</p>
                <small>{pendingPayments} pending, {rejectedPayments} rejected</small>
              </div>
            </section>
          </>
        )}

        {/* Charts + Tables - Only show in payment dashboard */}
        {activeDashboard === 'payment' && (
          <>
            <section className="charts">
              <div className="chart-card">
                <h3>Payment Methods</h3>
                <div className="fake-chart">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                    <div>💳 Card: {payments.filter(p => p.paymentMethod === 'Card').length}</div>
                    <div>🏦 Bank Transfer: {payments.filter(p => p.paymentMethod === 'Bank Transfer').length}</div>
                    <div>🅿️ PayPal: {payments.filter(p => p.paymentMethod === 'PayPal').length}</div>
                  </div>
                </div>
              </div>
              <div className="chart-card">
                <h3>Status Overview</h3>
                <div className="fake-chart">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                    <div>✅ Approved: {approvedPayments}</div>
                    <div>⏳ Pending: {pendingPayments}</div>
                    <div>❌ Rejected: {rejectedPayments}</div>
                  </div>
                </div>
              </div>
              <div className="chart-card">
                <h3>Recent Activity</h3>
                <div className="fake-chart">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', width: '100%', fontSize: '12px' }}>
                    {payments.slice(0, 5).map((payment, index) => (
                      <div key={payment._id || index}>
                        {payment.userName} - ${payment.amount} - {payment.status}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Recent Payments Table */}
            <section className="orders">
              <h2>Recent Payments</h2>
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Payment ID</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.slice(0, 10).map((payment, index) => (
                    <tr key={payment._id || index}>
                      <td>{payment.userName}</td>
                      <td>#{payment._id?.slice(-8)}</td>
                      <td>${payment.amount?.toLocaleString()}</td>
                      <td>{payment.paymentMethod}</td>
                      <td>{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td className={`status ${payment.status?.toLowerCase()}`}>
                        {payment.status === "Approved" && "✅ Approved"}
                        {payment.status === "Pending" && "⏳ Pending"}
                        {payment.status === "Rejected" && "❌ Rejected"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
