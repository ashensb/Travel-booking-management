import React, {useEffect,useState}from 'react'
import axios from 'axios'
import { useParams, useNavigate } from 'react-router-dom'
import "./EditDetails.css"
import UnifiedNav from "../../UnifiedNav/UnifiedNav";

const fetchHandler = async (id) =>{
    return await axios.get(`http://localhost:5000/bookings/${id}`).then((res) => res.data);
}

function EditDetails() {

     const navigate = useNavigate();
    const {id} = useParams();

    useEffect(()=>{
        fetchHandler(id).then((data)=>
        setFormData({
            ...data.booking,
        })
    )},[id])
    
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
        if (name === "phone") {
            const digitsOnly = value.replace(/\D/g, "");
            setFormData((prev) => ({ ...prev, phone: digitsOnly }));
            return;
        }
    setFormData((prev) => ({ ...prev, [name]: value }));
    };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log("Booking Data:", formData);
    // Simple client-side validations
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
    
    try {
        await axios.put(`http://localhost:5000/bookings/${id}`,{
            name : formData.name,
            email :  formData.email,
            date :  formData.date,
            phone : formData.phone,
            visitors :formData.visitors,
            vehicle : formData.vehicle,
            request : formData.request,
            packageName : formData.packageName,
            packagePrice : formData.packagePrice,
            packageId : formData.packageId
        })
             navigate(`/booking-details/${id}`);
       } catch (error) {
        console.error(error)
        }
   
  }
  
  return (
    <div className="modern-edit-page">
    
      <div  />
      
      <div >
        <div className="modern-edit-header">
          <h1 className="modern-edit-title">
            Edit Your <span className="accent">Booking</span>
          </h1>
          <p className="modern-edit-subtitle">
            Update your trip details and preferences
          </p>
        </div>

        <div className="modern-edit-grid">
          <div>
            <form onSubmit={handleSubmit}>
              {/* Contact Information */}
              <div >
                <div className="card-header">
                  <div className="card-icon indigo">👤</div>
                  <h3 className="card-title">Contact Information</h3>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <div className="input-wrapper">
                    
                      <input
                        type="text"
                        id="name"
                        name="name"
                        className="modern-input"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <div className="input-wrapper">
                    
                      <input
                        type="email"
                        id="email"
                        name="email"
                        className="modern-input"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={handleChange}
                        pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <div className="input-wrapper">
                    
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="modern-input"
                      placeholder="0771234567"
                      value={formData.phone}
                      onChange={handleChange}
                      inputMode="numeric"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Trip Details */}
              <div className="modern-card trip-card mb-6">
                <div className="card-header">
                  <div className="card-icon purple">🚗</div>
                  <h3 className="card-title">Trip Details</h3>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="date">Trip Date</label>
                    <div className="input-wrapper">
                      
                      <input
                        type="date"
                        id="date"
                        name="date"
                        className="modern-input"
                        value={formData.date}
                        onChange={handleChange}
                        min={getToday()}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="visitors">Number of Visitors</label>
                    <div className="input-wrapper">
                      
                      <input
                        type="number"
                        id="visitors"
                        name="visitors"
                        className="modern-input"
                        min="1"
                        value={formData.visitors}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>Vehicle Type</label>
                  <div className="vehicle-grid">
                    <div className="vehicle-option">
                      <input
                        type="radio"
                        id="tuktuk"
                        name="vehicle"
                        value="Tuktuk(3 seats)"
                        checked={formData.vehicle === "Tuktuk(3 seats)"}
                        onChange={handleChange}
                      />
                      <label htmlFor="tuktuk" className="vehicle-card">
                        <div className="vehicle-emoji">🛺</div>
                        <div className="vehicle-name">Tuktuk</div>
                        <div className="vehicle-seats">3 seats</div>
                        <div className="vehicle-price">$5/person</div>
                      </label>
                      <div className="vehicle-checkmark">✓</div>
                    </div>

                    <div className="vehicle-option">
                      <input
                        type="radio"
                        id="car"
                        name="vehicle"
                        value="Car(4 seats)"
                        checked={formData.vehicle === "Car(4 seats)"}
                        onChange={handleChange}
                      />
                      <label htmlFor="car" className="vehicle-card">
                        <div className="vehicle-emoji">🚗</div>
                        <div className="vehicle-name">Car</div>
                        <div className="vehicle-seats">4 seats</div>
                        <div className="vehicle-price">$8/person</div>
                      </label>
                      <div className="vehicle-checkmark">✓</div>
                    </div>

                    <div className="vehicle-option">
                      <input
                        type="radio"
                        id="van"
                        name="vehicle"
                        value="Van(8 seats)"
                        checked={formData.vehicle === "Van(8 seats)"}
                        onChange={handleChange}
                      />
                      <label htmlFor="van" className="vehicle-card">
                        <div className="vehicle-emoji">🚐</div>
                        <div className="vehicle-name">Van</div>
                        <div className="vehicle-seats">8 seats</div>
                        <div className="vehicle-price">$10/person</div>
                      </label>
                      <div className="vehicle-checkmark">✓</div>
                    </div>

                    <div className="vehicle-option">
                      <input
                        type="radio"
                        id="bus"
                        name="vehicle"
                        value="Bus(30 seats)"
                        checked={formData.vehicle === "Bus(30 seats)"}
                        onChange={handleChange}
                      />
                      <label htmlFor="bus" className="vehicle-card">
                        <div className="vehicle-emoji">🚌</div>
                        <div className="vehicle-name">Bus</div>
                        <div className="vehicle-seats">30 seats</div>
                        <div className="vehicle-price">$12/person</div>
                      </label>
                      <div className="vehicle-checkmark">✓</div>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="request">Special Requests</label>
                  <textarea
                    id="request"
                    name="request"
                    className="modern-textarea"
                    placeholder="Any special requests or notes?"
                    value={formData.request}
                    onChange={handleChange}
                    rows="4"
                  />
                </div>
              </div>

              {/* Package Information Display */}
              {formData.packageName && (
                <div className="modern-card package-card mb-6">
                  <div className="card-header">
                    <div className="card-icon green">📦</div>
                    <h3 className="card-title">Package Information</h3>
                  </div>
                  
                  <div className="package-details">
                    <div className="detail-item">
                      <span className="detail-label">Package Name</span>
                      <span className="detail-value">{formData.packageName}</span>
                    </div>
                    {formData.packagePrice && (
                      <div className="detail-item">
                        <span className="detail-label">Package Price</span>
                        <span className="detail-value">${formData.packagePrice}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="action-row">
                <button type="submit" className="subn">
                  Update Booking
                </button>
                <button
                  type="button"
                  className="modern-btn-primary1 cancel-btn"
                  onClick={() => navigate(`/booking-details/${id}`)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>

          {/* Price Summary Sidebar */}
          <div>
            <div className="price-summary-card">
              <div className="price-header">
                <span className="price-header-icon">💰</span>
                <h3 className="price-header-title">Price Summary</h3>
              </div>

              <div className="price-details">
                <div className="price-row">
                  <span className="price-label">Visitors</span>
                  <span className="price-v">{formData.visitors || 0}</span>
                </div>
                <div className="price-row">
                  <span className="price-label">Vehicle</span>
                  <span className="price-v">{formData.vehicle}</span>
                </div>
                <div className="price-row">
                  <span className="price-label">Rate per person</span>
                  <span className="price-v">
                    ${formData.vehicle === "Tuktuk(3 seats)" ? "5" : 
                      formData.vehicle === "Car(4 seats)" ? "8" :
                      formData.vehicle === "Van(8 seats)" ? "10" : "12"}
                  </span>
                </div>
                
                {/* Transport Cost Breakdown */}
                <div className="price-row">
                  <span className="price-label">Transport Cost</span>
                  <span className="price-v">
                    ${formData.vehicle === "Tuktuk(3 seats)" ? 5 * (formData.visitors || 0) : 
                      formData.vehicle === "Car(4 seats)" ? 8 * (formData.visitors || 0) :
                      formData.vehicle === "Van(8 seats)" ? 10 * (formData.visitors || 0) : 12 * (formData.visitors || 0)}
                  </span>
                </div>
                
                {/* Package Price if available */}
                {formData.packagePrice && parseFloat(formData.packagePrice) > 0 && (
                  <div className="price-row">
                    <span className="price-label">Package Price</span>
                    <span className="price-v">${formData.packagePrice}</span>
                  </div>
                )}
              </div>

              <div className="price-divider">
                <div className="price-total">
                  <span className="price-total-label">Total Amount</span>
                  <span className="price-total-amount">${computePrice(formData.visitors, formData.vehicle)}</span>
                </div>
              </div>

              <div className="trust-badges">
                <div className="trust-badge">
                  <span className="trust-icon">🔒</span>
                  Secure Payment
                </div>
                <div className="trust-badge">
                  <span className="trust-icon">⚡</span>
                  Instant Confirmation
                </div>
                <div className="trust-badge">
                  <span className="trust-icon">📞</span>
                  24/7 Support
                </div>
              </div>

              <div className="secure-text">
                Your booking is secure and encrypted
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditDetails
