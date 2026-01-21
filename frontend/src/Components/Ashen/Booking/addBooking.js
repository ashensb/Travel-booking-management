import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./addBooking.css";
import axios from "axios";
import UnifiedNav from "../../UnifiedNav/UnifiedNav";
import ChatWidget from "../Chat/ChatWidget";

function AddBooking() {
  const navigate = useNavigate();
  const location = useLocation();
  const [locks, setLocks] = useState({ vehicleLocked: false, maxVisitors: null });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    date: "",
    phone: "",
    visitors: 1,
    vehicle: "Tuktuk(3 seats)",
    request: "",
    packageName: "",
    packagePrice: "",
    packageId: "",
  });

  const [focusedField, setFocusedField] = useState("");

  // Prefill from previous page (navigate state) or localStorage
  useEffect(() => {
    // Auth guard: require login to access booking page
    try {
      const isLoggedIn = Boolean(
        localStorage.getItem('userRole') ||
        localStorage.getItem('userToken') ||
        localStorage.getItem('userId')
      );
      if (!isLoggedIn) {
        alert('Please log in to book a package.');
        navigate('/login', { state: { from: '/bookings/add' } });
        return;
      }
    } catch (_) {}

    try {
      const passed = location?.state?.user || location?.state?.customer || location?.state;
      const packageData = location?.state?.packageData;
      
      // Handle package data first
      if (packageData) {
        console.log('📦 Package data received:', packageData);
        // Sanitize price coming from details page (it might include $ or text)
        const rawPrice = packageData.price;
        const normalizedPrice = typeof rawPrice === 'number'
          ? rawPrice
          : parseFloat(String(rawPrice).replace(/[^0-9.]/g, '')) || 0;

        setLocks({
          vehicleLocked: Boolean(packageData.vehicleType),
          maxVisitors: packageData.maxVisitors || null,
        });
        setFormData((prev) => ({
          ...prev,
          packageName: packageData.packageName || "",
          packagePrice: normalizedPrice,
          packageId: packageData.packageId || "",
          // Set vehicle based on package vehicle type
          vehicle: mapPackageVehicleToBookingVehicle(packageData.vehicleType) || prev.vehicle,
          // Set max visitors based on package
          visitors: Math.min(prev.visitors, packageData.maxVisitors || prev.visitors),
        }));
        console.log('💰 Package price (normalized):', normalizedPrice);
      }
      
      // Handle user data
      if (passed && (passed.name || passed.email)) {
        setFormData((prev) => ({
          ...prev,
          name: passed.name ?? prev.name,
          email: passed.email ?? passed.gmail ?? prev.email,
          phone: passed.phone ?? passed.phoneNumber ?? prev.phone,
        }));
        return;
      }

      const stored = localStorage.getItem('userInfo');
      if (stored) {
        const parsed = JSON.parse(stored);
        const u = parsed?.user || parsed;
        if (u && (u.name || u.gmail || u.email)) {
          setFormData((prev) => ({
            ...prev,
            name: u.name ?? prev.name,
            email: u.email ?? u.gmail ?? prev.email,
            phone: u.phone ?? u.phoneNumber ?? prev.phone,
          }));
        }
      }
    } catch (_) {}
  }, [location]);

  // Map package vehicle type to booking vehicle options
  const mapPackageVehicleToBookingVehicle = (packageVehicleType) => {
    if (!packageVehicleType) return null;
    
    const vehicleMapping = {
      'tuk tuk': 'Tuktuk(3 seats)',
      'car': 'Car(4 seats)',
      'van': 'Van(8 seats)',
      'bus': 'Bus(30 seats)',
      'Safari Jeep': 'Van(8 seats)', // Map Safari Jeep to Van
    };
    
    return vehicleMapping[packageVehicleType.toLowerCase()] || null;
  };

  const vehicles = [
    { value: "Tuktuk(3 seats)", label: "Tuktuk", seats: "3 seats", price: 5, icon: "🛺" },
    { value: "Car(4 seats)", label: "Car", seats: "4 seats", price: 8, icon: "🚗" },
    { value: "Van(8 seats)", label: "Van", seats: "8 seats", price: 10, icon: "🚐" },
    { value: "Bus(30 seats)", label: "Bus", seats: "30 seats", price: 12, icon: "🚌" },
  ];

  const computePrice = (visitors, vehicle) => {
    const basePerVisitor = {
      "Tuktuk(3 seats)": 5,
      "Car(4 seats)": 8,
      "Van(8 seats)": 10,
      "Bus(30 seats)": 12,
    };
    const perVisitor = basePerVisitor[vehicle] || 0;
    const num = Number(visitors) || 0;
    const transportCost = perVisitor * num;
    
    // Add package price if available
    const packagePrice = parseFloat(formData.packagePrice) || 0;
    const total = transportCost + packagePrice;
    
    console.log('🧮 Price calculation:', {
      visitors: num,
      vehicle: vehicle,
      perVisitor: perVisitor,
      transportCost: transportCost,
      packagePrice: packagePrice,
      packagePriceRaw: formData.packagePrice,
      total: total
    });
    
    return total;
  };

  const getToday = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "vehicle" && locks.vehicleLocked) {
      // Ignore attempts to change vehicle when locked by package
      return;
    }
    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, phone: digitsOnly }));
      return;
    }
    if (name === "visitors") {
      const num = Number(value) || 0;
      const capped = locks.maxVisitors ? Math.min(num, locks.maxVisitors) : num;
      setFormData((prev) => ({ ...prev, visitors: capped }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email.includes("@")) {
      alert("Please enter a valid email that includes @");
      return;
    }
    if (!/^\d+$/.test(formData.phone)) {
      alert("Phone must contain digits only");
      return;
    }
    if (formData.date < getToday()) {
      alert("Please select today or a future date");
      return;
    }

    const url = 'http://localhost:5000/bookings';

    try {
      const response = await axios.post(url, formData);
      const created = response?.data?.booking;
      const id = created?.id || created?._id;
      if (id) {
        try { 
          sessionStorage.setItem('lastBookingId', String(id)); 
        } catch (_) {}
        navigate(`/booking-details/${id}`);
      } else {
        navigate("/booking-details");
      }
    } catch (error) {
      // More detailed logging to help debugging
      console.error('Create booking failed:', error);
      const serverMessage = error?.response?.data?.message || error?.message || 'Failed to create booking';
      alert(`${serverMessage}. Please try again.`);
    }
  };

  const handleViewDetails = () => {
    let lastId = null;
    try { 
      lastId = sessionStorage.getItem('lastBookingId'); 
    } catch (_) {}
    if (lastId) {
      navigate(`/booking-details/${lastId}`);
    } else {
      alert('No recent booking found. Please make a booking first.');
    }
  };

  const totalPrice = computePrice(formData.visitors, formData.vehicle);
  const selectedVehicle = vehicles.find((v) => v.value === formData.vehicle);

  return (
    <div className="modern-booking-page">
      <UnifiedNav />
      <div style={{ height: 56 }} />
      <ChatWidget />

      <div className="modern-booking-container">
        <div className="modern-booking-header">
          <h1 className="modern-booking-title">
            Book Your <span className="accent">Adventure</span>
          </h1>
          <p className="modern-booking-subtitle">Secure your spot in just a few clicks</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modern-booking-grid">
            <div className="form-column">
              <div className="modern-card contact-card">
                <div className="card-header">
                  <div className="card-icon indigo">
                    <span role="img" aria-label="user">👤</span>
                  </div>
                  <h2 className="card-title">Contact Details</h2>
                </div>

                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <div className="input-wrapper">
                    
                    <input
                      id="name"
                      type="text"
                      name="name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("name")}
                      onBlur={() => setFocusedField("")}
                      className={`modern-input ${focusedField === "name" ? "focused" : ""}`}
                      required
                      aria-required="true"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="email">Email Address *</label>
                    <div className="input-wrapper">
                      
                      <input
                        id="email"
                        type="email"
                        name="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("email")}
                        onBlur={() => setFocusedField("")}
                        className={`modern-input ${focusedField === "email" ? "focused" : ""}`}
                        required
                        aria-required="true"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number *</label>
                    <div className="input-wrapper">
                     
                      <input
                        id="phone"
                        type="tel"
                        name="phone"
                        placeholder="07********"
                        value={formData.phone}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("phone")}
                        onBlur={() => setFocusedField("")}
                        className={`modern-input ${focusedField === "phone" ? "focused" : ""}`}
                        inputMode="numeric"
                        required
                        aria-required="true"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="modern-card trip-card">
                <div className="card-header">
                  <div className="card-icon purple">
                    <span role="img" aria-label="calendar">📅</span>
                  </div>
                  <h2 className="card-title">Trip Information</h2>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="date">Travel Date *</label>
                    <div className="input-wrapper">
                      
                      <input
                        id="date"
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("date")}
                        onBlur={() => setFocusedField("")}
                        className={`modern-input purple-focus ${focusedField === "date" ? "focused" : ""}`}
                        min={getToday()}
                        required
                        aria-required="true"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="visitors">Number of Visitors *</label>
                    <div className="input-wrapper">
                    
                      <input
                        id="visitors"
                        type="number"
                        name="visitors"
                        min="1"
                      max={locks.maxVisitors || undefined}
                        value={formData.visitors}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("visitors")}
                        onBlur={() => setFocusedField("")}
                        className={`modern-input purple-focus ${focusedField === "visitors" ? "focused" : ""}`}
                        required
                        aria-required="true"
                      />
                    </div>
                  {locks.maxVisitors ? (
                    <small className="hint-text">Max allowed by package: {locks.maxVisitors}</small>
                  ) : null}
                  </div>
                </div>

                <div className="form-group">
                  <label>Choose Your Vehicle *</label>
                  {locks.vehicleLocked ? (
                    <p className="vehicle-note">Vehicle is fixed by the selected package</p>
                  ) : null}
                  <div className="vehicle-grid" role="radiogroup" aria-label="Vehicle selection">
                    {vehicles.map((v) => (
                      <label key={v.value} className="vehicle-option">
                        <input
                          type="radio"
                          name="vehicle"
                          value={v.value}
                          checked={formData.vehicle === v.value}
                          onChange={handleChange}
                          disabled={locks.vehicleLocked && formData.vehicle !== v.value}
                          aria-label={`${v.label} - ${v.seats} - $${v.price} per person`}
                        />
                        <div className="vehicle-card">
                          <div className="vehicle-emoji" role="img" aria-label={v.label}>
                            {v.icon}
                          </div>
                          <div className="vehicle-name">{v.label}</div>
                          <div className="vehicle-seats">{v.seats}</div>
                          <div className="vehicle-price">${v.price}/person</div>
                        </div>
                        {formData.vehicle === v.value && (
                          <span className="vehicle-checkmark" aria-label="selected">✓</span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modern-card contact-card">
                <div className="card-header">
                  <div className="card-icon indigo">
                    <span role="img" aria-label="message">💬</span>
                  </div>
                  <h2 className="card-title">Special Requests</h2>
                </div>

                <div className="form-group">
                  <label htmlFor="request">Any special requirements? (Optional)</label>
                  <textarea
                    id="request"
                    name="request"
                    placeholder="Tell us about any special needs or preferences..."
                    value={formData.request}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("request")}
                    onBlur={() => setFocusedField("")}
                    className={`modern-textarea ${focusedField === "request" ? "focused" : ""}`}
                    rows="4"
                  />
                </div>

                {/* Hidden fields for package data */}
                {formData.packageId && (
                  <input type="hidden" name="packageId" value={formData.packageId} />
                )}
                {formData.packageName && (
                  <input type="hidden" name="packageName" value={formData.packageName} />
                )}
              </div>
            </div>

            <div className="summary-column">
              {/* Package Information Card */}
              {formData.packageName && (
                <div className="package-info-card">
                  <div className="package-header">
                    <span className="package-header-icon" role="img" aria-label="package">📦</span>
                    <h2 className="package-header-title">Selected Package</h2>
                  </div>
                  <div className="package-details">
                    <div className="package-row">
                      <span className="package-label">Package Name</span>
                      <span className="package-value">{formData.packageName}</span>
                    </div>
                    {formData.packagePrice && (
                      <div className="package-row">
                        <span className="package-label">Package Price</span>
                        <span className="package-value">${formData.packagePrice}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="bbxcard">
                <div className="price-header">
                  <span className="price-header-icon" role="img" aria-label="money">💰</span>
                  <h2 className="price-header-title">Price Summary</h2>
                </div>

                <div className="price-details">
                  <div className="price-row">
                    <span className="price-label">Vehicle Type</span>
                    <span className="price-value">{selectedVehicle?.label || ""}</span>
                  </div>
                  <div className="price-row">
                    <span className="price-label">Visitors</span>
                    <span className="price-value">{formData.visitors}</span>
                  </div>
                  <div className="price-row">
                    <span className="price-label">Price per Person</span>
                    <span className="price-value">${selectedVehicle?.price || 0}</span>
                  </div>
                  
                  {/* Transport Cost Breakdown */}
                  <div className="price-row">
                    <span className="price-label">Transport Cost</span>
                    <span className="price-value">${(selectedVehicle?.price || 0) * formData.visitors}</span>
                  </div>
                  
                  {/* Package Price if available */}
                  {formData.packagePrice && parseFloat(formData.packagePrice) > 0 && (
                    <div className="price-row">
                      <span className="price-label">Package Price</span>
                      <span className="price-value">${formData.packagePrice}</span>
                    </div>
                  )}
                  
                  <div className="price-divider">
                    <div className="price-total">
                      <span className="price-total-label">Total Amount</span>
                      <span className="price-total-amount">${totalPrice}</span>
                    </div>
                  </div>
                </div>

                <div className="trust-badges">
                  <div className="trust-badge">
                    <span className="trust-icon" aria-hidden="true">✓</span>
                    Instant confirmation
                  </div>
                  <div className="trust-badge">
                    <span className="trust-icon" aria-hidden="true">✓</span>
                    Free cancellation up to 24h
                  </div>
                  <div className="trust-badge">
                    <span className="trust-icon" aria-hidden="true">✓</span>
                    Best price guarantee
                  </div>
                </div>

                

                <button type="submit" className="modern-btn modern-btn-primary confirm-btn">
                  Confirm Booking
                  <span className="btn-txt" aria-hidden="true">→</span>
                </button>
                

                <button 
                  type="button" 
                  onClick={handleViewDetails}
                  className="modern-btn modern-btn-secondary"
                >
                  View Booking Details
                </button>

                <p className="secure-text">Secure payment • Encrypted data</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddBooking;