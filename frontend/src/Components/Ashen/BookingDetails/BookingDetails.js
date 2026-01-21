import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./BookingDetails.css";
import axios from "axios";
import UnifiedNav from "../../UnifiedNav/UnifiedNav";

const URL = "http://localhost:5000/bookings";

const fetchById = async (id) => {
  return await axios.get(`${URL}/${id}`).then((res) => res.data);
};

function BookingDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const computeTransportCost = (visitors, vehicle) => {
    const basePerVisitor = {
      "Tuktuk(3 seats)": 5,
      "Car(4 seats)": 8,
      "Van(8 seats)": 10,
      "Bus(30 seats)": 12,
    };
    const perVisitor = basePerVisitor[vehicle] || 0;
    const num = Number(visitors) || 0;
    return perVisitor * num;
  };

  const computeTotalAmount = (bookingObj) => {
    if (!bookingObj) return 0;
    const transport = computeTransportCost(bookingObj.visitors, bookingObj.vehicle);
    const packagePrice = parseFloat(bookingObj.packagePrice) || 0;
    return transport + packagePrice;
  };

  const getVehiclePrice = (vehicle) => {
    const prices = {
      "Tuktuk(3 seats)": 5,
      "Car(4 seats)": 8,
      "Van(8 seats)": 10,
      "Bus(30 seats)": 12,
    };
    return prices[vehicle] || 0;
  };

  useEffect(() => {
    if (!id) {
      setError("No booking ID provided");
      setLoading(false);
      return;
    }
    setLoading(true);
    const trimmedId = String(id).trim();
    fetchById(trimmedId)
      .then((data) => setBooking(data.booking))
      .catch((e) => {
        const message =
          e?.response?.data?.message ||
          e?.message ||
          "Failed to load booking";
        setError(message);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this booking?"
    );
    if (!confirmDelete || !id) return;
    try {
      await axios.delete(`${URL}/${id}`);
      alert("Booking deleted successfully!");
      navigate("/");
    } catch (error) {
      console.error("Delete failed", error);
      alert("Failed to delete booking. Please try again.");
    }
  };

  const handleEdit = () => {
    if (!id) return;
    navigate(`/booking-details/${id}/edit`);
  };

  const handlePay = () => {
    const bookingId = booking?.id || booking?._id || id;
    const totalAmount = computeTotalAmount(booking);
    navigate('/homePayment', {
      state: {
        bookingId,
        userName: booking.name,
        amount: totalAmount
      }
    });
  };

  const handleDownloadPDF = () => {
    if (!booking) return;

    const bookingId = booking.id || booking._id || id;
    const displayDate = booking.date
      ? new Date(booking.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      : "-";
    const transportCost = computeTransportCost(booking.visitors, booking.vehicle);
    const packagePrice = parseFloat(booking.packagePrice) || 0;
    const totalAmount = transportCost + packagePrice;
    const vehiclePrice = getVehiclePrice(booking.vehicle);

    const printWindow = window.open("", "_blank");

    const pdfContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Booking Details - ${booking.name}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              padding: 40px;
              background: white;
              color: #333;
              line-height: 1.6;
            }
            .header {
              text-align: center;
              margin-bottom: 40px;
              border-bottom: 4px solid #4f46e5;
              padding-bottom: 30px;
            }
            .header h1 {
              color: #4f46e5;
              font-size: 36px;
              margin-bottom: 10px;
            }
            .header p {
              color: #6b7280;
              font-size: 16px;
            }
            .booking-id {
              background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
              padding: 15px 20px;
              border-radius: 12px;
              text-align: center;
              margin-bottom: 30px;
              font-weight: 600;
              color: #374151;
              border: 2px solid #d1d5db;
            }
            .content-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 25px;
              margin-bottom: 30px;
            }
            .card {
              border: 2px solid #e5e7eb;
              border-radius: 16px;
              padding: 25px;
              background: #fafafa;
            }
            .card-title {
              font-size: 20px;
              font-weight: 700;
              color: #111827;
              margin-bottom: 20px;
              border-bottom: 3px solid #4f46e5;
              padding-bottom: 10px;
              display: flex;
              align-items: center;
              gap: 10px;
            }
            .card-icon {
              font-size: 24px;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              padding: 12px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .detail-row:last-child {
              border-bottom: none;
            }
            .detail-label {
              font-weight: 600;
              color: #6b7280;
              text-transform: uppercase;
              font-size: 13px;
              letter-spacing: 0.5px;
            }
            .detail-value {
              color: #111827;
              font-weight: 600;
              font-size: 15px;
            }
            .price-summary {
              background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
              color: white;
              padding: 30px;
              border-radius: 16px;
              margin-bottom: 30px;
              box-shadow: 0 10px 25px rgba(79, 70, 229, 0.3);
            }
            .price-title {
              font-size: 24px;
              font-weight: 700;
              margin-bottom: 20px;
              text-align: center;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 10px;
            }
            .price-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 12px;
              font-size: 15px;
            }
            .price-label {
              color: #e0e7ff;
            }
            .price-value {
              font-weight: 600;
            }
            .price-total {
              border-top: 3px solid rgba(255,255,255,0.3);
              padding-top: 20px;
              margin-top: 20px;
              display: flex;
              justify-content: space-between;
              font-size: 20px;
              font-weight: 700;
            }
            .price-total-amount {
              font-size: 32px;
            }
            .notes-section {
              background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
              border: 2px solid #86efac;
              padding: 20px;
              border-radius: 12px;
              margin-top: 30px;
            }
            .notes-title {
              font-weight: 700;
              color: #065f46;
              margin-bottom: 12px;
              font-size: 18px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .notes-content {
              color: #064e3b;
              font-style: italic;
              line-height: 1.7;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              color: #6b7280;
              font-size: 13px;
              border-top: 2px solid #e5e7eb;
              padding-top: 20px;
            }
            .footer p {
              margin-bottom: 8px;
            }
            .footer strong {
              color: #374151;
            }
            .trust-badges {
              display: flex;
              justify-content: space-around;
              margin-top: 30px;
              padding: 20px;
              background: #f9fafb;
              border-radius: 12px;
              border: 1px solid #e5e7eb;
            }
            .trust-badge {
              text-align: center;
              font-size: 14px;
              color: #374151;
            }
            .trust-badge-icon {
              font-size: 32px;
              margin-bottom: 8px;
            }
            @media print {
              body { 
                margin: 0;
                padding: 20px;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🎫 Booking Confirmation</h1>
            <p>Your trip details and confirmation</p>
          </div>
          
          <div class="booking-id">
            <strong>Booking ID:</strong> ${String(bookingId).slice(-8).toUpperCase()} | 
            <strong>Generated:</strong> ${new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
          
          <div class="content-grid">
            <div class="card">
              <div class="card-title">
                <span class="card-icon">👤</span>
                Contact Information
              </div>
              <div class="detail-row">
                <span class="detail-label">Full Name</span>
                <span class="detail-value">${booking.name}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Email Address</span>
                <span class="detail-value">${booking.email}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Phone Number</span>
                <span class="detail-value">${booking.phone}</span>
              </div>
            </div>
            
            <div class="card">
              <div class="card-title">
                <span class="card-icon">🚗</span>
                Trip Details
              </div>
              <div class="detail-row">
                <span class="detail-label">Travel Date</span>
                <span class="detail-value">${displayDate}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Vehicle Type</span>
                <span class="detail-value">${booking.vehicle}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Total Visitors</span>
                <span class="detail-value">${booking.visitors} person(s)</span>
              </div>
              ${booking.packageName ? `
              <div class="detail-row">
                <span class="detail-label">Package Name</span>
                <span class="detail-value">${booking.packageName}</span>
              </div>
              ` : ''}
              ${booking.packagePrice ? `
              <div class="detail-row">
                <span class="detail-label">Package Price</span>
                <span class="detail-value">$${parseFloat(booking.packagePrice) || 0}</span>
              </div>
              ` : ''}
            </div>
          </div>
          
          <div class="price-summary">
            <div class="price-title">
              <span>💰</span>
              Payment Summary
            </div>
            <div class="price-row">
              <span class="price-label">Number of Visitors:</span>
              <span class="price-value">${booking.visitors}</span>
            </div>
            <div class="price-row">
              <span class="price-label">Selected Vehicle:</span>
              <span class="price-value">${booking.vehicle}</span>
            </div>
            <div class="price-row">
              <span class="price-label">Rate per Person:</span>
              <span class="price-value">$${vehiclePrice}</span>
            </div>
            <div class="price-row">
              <span class="price-label">Transport Cost:</span>
              <span class="price-value">$${transportCost}</span>
            </div>
            ${packagePrice > 0 ? `
            <div class="price-row">
              <span class="price-label">Package Price:</span>
              <span class="price-value">$${packagePrice}</span>
            </div>
            ` : ''}
            <div class="price-total">
              <span>Total Amount:</span>
              <span class="price-total-amount">$${totalAmount}</span>
            </div>
          </div>
          
          ${
            booking.request
              ? `
            <div class="notes-section">
              <div class="notes-title">
                <span>📝</span>
                Special Requests
              </div>
              <div class="notes-content">${booking.request}</div>
            </div>
          `
              : ""
          }
          
          <div class="trust-badges">
            <div class="trust-badge">
              <div class="trust-badge-icon">🔒</div>
              <div><strong>Secure</strong><br>Payment</div>
            </div>
            <div class="trust-badge">
              <div class="trust-badge-icon">⚡</div>
              <div><strong>Instant</strong><br>Confirmation</div>
            </div>
            <div class="trust-badge">
              <div class="trust-badge-icon">📞</div>
              <div><strong>24/7</strong><br>Support</div>
            </div>
          </div>
          
          <div class="footer">
            <p><strong>Thank you for choosing our service!</strong></p>
            <p>For support and inquiries: <strong>support@example.com</strong> | Phone: <strong>+1-800-123-4567</strong></p>
            <p>This booking confirmation was generated on ${new Date().toLocaleString()}</p>
            <p style="margin-top: 15px; color: #4f46e5; font-weight: 600;">Safe travels! 🌟</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(pdfContent);
    printWindow.document.close();

    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };
  };

  const handleCopy = async (text, label) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(text || ""));
        alert(`✓ ${label} copied to clipboard!`);
      } else {
        const el = document.createElement("textarea");
        el.value = String(text || "");
        el.style.position = "absolute";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
        alert(`✓ ${label} copied to clipboard!`);
      }
    } catch (err) {
      alert(`Unable to copy ${label.toLowerCase()}`);
    }
  };

  if (loading) {
    return (
      <div className="modern-details-page">
        <UnifiedNav />
        <div style={{ height: 60 }} />
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "calc(100vh - 60px)",
            padding: 16,
          }}
        >
          <div className="details-container">
            <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⏳</div>
            <div>Loading your booking details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="modern-details-page">
        <UnifiedNav />
        <div style={{ height: 60 }} />
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "calc(100vh - 60px)",
            padding: 16,
          }}
        >
          <div className="details-container">
            <div style={{ fontSize: "2rem", marginBottom: "1rem", color: "#ef4444" }}>❌</div>
            <div style={{ color: "#ef4444", fontWeight: 600 }}>Error: {error}</div>
            <button
              onClick={() => navigate("/")}
              style={{
                marginTop: "1.5rem",
                padding: "0.75rem 1.5rem",
                background: "#4f46e5",
                color: "white",
                border: "none",
                borderRadius: "0.5rem",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="modern-details-page">
        <UnifiedNav />
        <div style={{ height: 60 }} />
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "calc(100vh - 60px)",
            padding: 16,
          }}
        >
          <div className="details-container">
            <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>🔍</div>
            <div>Booking not found.</div>
            <button
              onClick={() => navigate("/")}
              style={{
                marginTop: "1.5rem",
                padding: "0.75rem 1.5rem",
                background: "#4f46e5",
                color: "white",
                border: "none",
                borderRadius: "0.5rem",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayDate = booking.date
    ? new Date(booking.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      })
    : "-";
  const totalAmount = computeTotalAmount(booking);
  const bookingId = booking.id || booking._id || id;
  const vehiclePrice = getVehiclePrice(booking.vehicle);

  return (
    <div className="modern-details-page">
      <UnifiedNav />
      <div style={{ height: 60 }} />

      <div className="modern-details-container">
        <div className="modern-details-header">
          <h1 className="modern-details-title">
            Your <span className="accent">Booking</span> Details
          </h1>
          <p className="modern-details-subtitle">
            Review your trip information and manage your booking
          </p>
        </div>

        <div className="modern-details-grid">
          <div>
            {/* Contact Information */}
            <div className="modern-card contact-card mb-6">
              <div className="card-header">
                <div className="card-icon indigo">
                  <span role="img" aria-label="user">
                    👤
                  </span>
                </div>
                <h3 className="card-title">Contact Information</h3>
              </div>

              <div className="detail-item">
                <span className="detail-label">Name</span>
                <span className="detail-value">{booking.name}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Email</span>
                <span className="detail-value-with-action">
                  {booking.email}
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => handleCopy(booking.email, "Email")}
                    aria-label="Copy email"
                  >
                    📋 Copy
                  </button>
                </span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Phone</span>
                <span className="detail-value-with-action">
                  {booking.phone}
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => handleCopy(booking.phone, "Phone")}
                    aria-label="Copy phone"
                  >
                    📋 Copy
                  </button>
                </span>
              </div>
            </div>

            {/* Trip Details */}
            <div className="modern-card trip-card mb-6">
              <div className="card-header">
                <div className="card-icon purple">
                  <span role="img" aria-label="car">
                    🚗
                  </span>
                </div>
                <h3 className="card-title">Trip Details</h3>
              </div>

              <div className="detail-item">
                <span className="detail-label">Date</span>
                <span className="detail-value">{displayDate}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Vehicle</span>
                <span className="detail-value">{booking.vehicle}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Visitors</span>
                <span className="detail-value">{booking.visitors} person(s)</span>
              </div>

            {booking.packageName ? (
              <div className="detail-item">
                <span className="detail-label">Package Name</span>
                <span className="detail-value">{booking.packageName}</span>
              </div>
            ) : null}

            {booking.packagePrice ? (
              <div className="detail-item">
                <span className="detail-label">Package Price</span>
                <span className="detail-value">${parseFloat(booking.packagePrice) || 0}</span>
              </div>
            ) : null}
            </div>

            {/* Special Requests */}
            <div className="modern-card notes-card mb-6">
              <div className="card-header">
                <div className="card-icon green">
                  <span role="img" aria-label="notes">
                    📝
                  </span>
                </div>
                <h3 className="card-title">Special Requests</h3>
              </div>

              <div className="notes-content">
                {booking.request || "No special requests provided"}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button
                className="editn"
                onClick={handleEdit}
                aria-label="Edit booking"
              >
                Edit Booking
              </button>

              <button
                className="payn"
                onClick={handlePay}
                aria-label="Pay now"
              >
              
                Pay Now
              </button>

              <button
                className="pdfn"
                onClick={handleDownloadPDF}
                aria-label="Download PDF"
              >
                <span className="modern-btn-icon" role="img" aria-label="document">
                  📄
                </span>
                Download PDF
              </button>

              <button
                className="deleten"
                onClick={handleDelete}
                aria-label="Delete booking"
              >
                Delete Booking
              </button>
            </div>
          </div>

          {/* Price Summary Sidebar */}
          <div>
            <div className="dsaaa">
              <div className="price-header">
                <span className="price-header-icon" role="img" aria-label="money">
                  💰
                </span>
                <h3 className="price-header-title">Price Summary</h3>
              </div>

              <div className="booking-id-badge">
                <span className="booking-id-icon" role="img" aria-label="id">
                  🆔
                </span>
                <span>
                  Booking ID: <strong>{String(bookingId).slice(-8).toUpperCase()}</strong>
                </span>
              </div>

              <div >
                <div className="price-row">
                  <span className="price-label">Visitors</span>
                  <span className="price-v">{booking.visitors}</span>
                </div>
                <div className="price-row">
                  <span className="price-label">Vehicle</span>
                  <span className="price-v">{booking.vehicle}</span>
                </div>
                <div className="price-row">
                  <span className="price-label">Rate per person</span>
                  <span className="price-v">${vehiclePrice}</span>
                </div>
                <div className="price-row">
                  <span className="price-label">Transport Cost</span>
                  <span className="price-v">${computeTransportCost(booking.visitors, booking.vehicle)}</span>
                </div>
                {booking.packagePrice ? (
                  <div className="price-row">
                    <span className="price-label">Package Price</span>
                    <span className="price-v">${parseFloat(booking.packagePrice) || 0}</span>
                  </div>
                ) : null}
              </div>

              <div className="price-divider">
                <div className="price-total">
                  <span className="price-total-label">Total Amount</span>
                  <span className="price-total-amount">${totalAmount}</span>
                </div>
              </div>

              <div className="trust-badges">
                <div className="trust-badge">
                  <span className="trust-icon" role="img" aria-label="secure">
                    🔒
                  </span>
                  Secure Payment
                </div>
                <div className="trust-badge">
                  <span className="trust-icon" role="img" aria-label="instant">
                    ⚡
                  </span>
                  Instant Confirmation
                </div>
                <div className="trust-badge">
                  <span className="trust-icon" role="img" aria-label="support">
                    📞
                  </span>
                  24/7 Support
                </div>
              </div>

              <div className="secure-text">Your booking is secure and encrypted</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingDetails;