import React, { useMemo, useState } from "react";
import axios from "axios";
import UnifiedNav from "../../UnifiedNav/UnifiedNav";
import "./customizePackage.css";

function CustomizePackage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    country: "",
    destinations: [],
    travelStartDate: "",
    travelEndDate: "",
    durationDays: "",
    numAdults: "",
    numChildren: "",
    totalVisitors: "",
    tripType: "",
    hotelType: "",
    roomType: "",
    specialRequirements: "",
    vehicleType: "",
    withDriverGuide: false,
    airportPickup: false,
    pickupLocation: "",
    pickupDateTime: "",
    dropLocation: "",
    budgetMin: "",
    budgetMax: "",
    currency: "USD",
    specialRequests: "",
    otherDestinations: "",
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [currentStep, setCurrentStep] = useState(1);
  const todayISO = new Date().toISOString().split('T')[0];

  const countries = useMemo(() => [
    "Sri Lanka", "India", "United Kingdom", "United States", 
    "Australia", "Germany", "France", "Canada", "Japan"
  ], []);

  const destinationsList = useMemo(() => [
    "Colombo", "Kandy", "Galle", "Ella", 
    "Nuwara Eliya", "Sigiriya", "Anuradhapura", "Trincomalee"
  ], []);

  const destinationInfo = useMemo(() => ({
    "Colombo": {
      about: "Sri Lanka's commercial capital with colonial architecture, markets, and seaside promenades.",
      places: ["Galle Face Green","Gangaramaya Temple","Pettah Market","Independence Square"]
    },
    "Kandy": {
      about: "A scenic hill city and UNESCO site, home to the Temple of the Tooth.",
      places: ["Temple of the Tooth","Kandy Lake","Royal Botanical Gardens","Bahirawakanda Vihara Buddha"]
    },
    "Galle": {
      about: "Historic coastal city famed for the Dutch-built Galle Fort.",
      places: ["Galle Fort","Lighthouse","Unawatuna Beach","Jungle Beach"]
    },
    "Ella": {
      about: "Laid-back hill town with tea estates, hikes, and viewpoints.",
      places: ["Nine Arches Bridge","Little Adam's Peak","Ravana Falls","Ella Rock"]
    },
    "Nuwara Eliya": {
      about: "Tea country highlands with cool climate and colonial charm.",
      places: ["Gregory Lake","Tea Plantations","Horton Plains","Victoria Park"]
    },
    "Sigiriya": {
      about: "Ancient rock fortress also known as Lion Rock.",
      places: ["Sigiriya Rock Fortress","Pidurangala Rock","Sigiriya Museum"]
    },
    "Anuradhapura": {
      about: "Ancient capital with sprawling ruins and stupas.",
      places: ["Ruwanwelisaya","Jaya Sri Maha Bodhi","Isurumuniya","Abhayagiriya"]
    },
    "Trincomalee": {
      about: "East coast port city known for pristine beaches and marine life.",
      places: ["Nilaveli Beach","Pigeon Island","Koneswaram Temple","Marble Beach"]
    }
  }), []);
  const [activeDestination, setActiveDestination] = useState("");

  const tripTypes = useMemo(() => [
    'Honeymoon', 'Family', 'Adventure', 'Cultural', 'Beach', 'Solo'
  ], []);

  const hotelTypes = useMemo(() => ['Budget', 'Standard', 'Luxury'], []);
  const roomTypes = useMemo(() => ['Single', 'Double', 'Family', 'Suite'], []);
  const vehicleTypes = useMemo(() => ['Car', 'Van', 'Mini Bus'], []);
  const currencies = useMemo(() => ['USD', 'GBP', 'EUR', 'LKR'], []);

  const steps = [
    { id: 1, title: "Contact Info", icon: "👤" },
    { id: 2, title: "Trip Details", icon: "✈️" },
    { id: 3, title: "Preferences", icon: "⚙️" },
    { id: 4, title: "Budget", icon: "💰" }
  ];

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => {
      const next = { 
        ...prev, 
        [name]: type === 'checkbox' ? checked : value 
      };
      if (name === 'numAdults' || name === 'numChildren') {
        const adults = Number(name === 'numAdults' ? value : next.numAdults || 0) || 0;
        const children = Number(name === 'numChildren' ? value : next.numChildren || 0) || 0;
        next.totalVisitors = String(adults + children);
      }
      return next;
    });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  // Keep duration in sync when dates change
  const onDateChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      const start = next.travelStartDate ? new Date(next.travelStartDate) : null;
      const end = next.travelEndDate ? new Date(next.travelEndDate) : null;
      if (start && end && end > start) {
        const ms = end - start;
        next.durationDays = Math.ceil(ms / (1000 * 60 * 60 * 24));
      } else {
        next.durationDays = "";
      }
      return next;
    });
  };

  const onToggleDestination = (destination) => {
    setForm((prev) => {
      const set = new Set(prev.destinations);
      if (set.has(destination)) {
        set.delete(destination);
      } else {
        set.add(destination);
      }
      return { ...prev, destinations: Array.from(set) };
    });
  };

  const validate = () => {
    const newErrors = {};
    
    if (!form.fullName.trim()) newErrors.fullName = "Full Name is required";
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!form.phone.trim()) newErrors.phone = "Phone Number is required";
    if (!form.country) newErrors.country = "Country is required";
    if (!form.tripType) newErrors.tripType = "Type of Trip is required";
    
    // Date validations
    const start = form.travelStartDate ? new Date(form.travelStartDate) : null;
    const end = form.travelEndDate ? new Date(form.travelEndDate) : null;
    const startOfToday = new Date();
    startOfToday.setHours(0,0,0,0);
    if (start && start < startOfToday) {
      newErrors.travelStartDate = "Start date cannot be in the past";
    }
    if (start && end) {
      if (end <= start) {
        newErrors.travelEndDate = "End date must be after start date (at least next day)";
      } else {
        const ms = end - start;
        const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
        // override duration with calculated days
        form.durationDays = String(days);
      }
    }

    // Pickup validations
    if (form.pickupDateTime) {
      const pickup = new Date(form.pickupDateTime);
      const now = new Date();
      if (pickup < now) {
        newErrors.pickupDateTime = "Pickup date/time cannot be in the past";
      }
      // Require same calendar day as Travel Start Date when start is set
      if (start) {
        const sameDay = start.getFullYear() === pickup.getFullYear() &&
          start.getMonth() === pickup.getMonth() &&
          start.getDate() === pickup.getDate();
        if (!sameDay) {
          newErrors.pickupDateTime = "Pickup must be on the Travel Start Date";
        }
      }
      if (end && pickup > end) {
        newErrors.pickupDateTime = "Pickup must be on or before trip end date";
      }
    }
    if (form.airportPickup && !form.pickupDateTime) {
      newErrors.pickupDateTime = "Pickup date/time is required when Airport Pickup is selected";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Prevent Enter key from submitting the form unintentionally
  const handleFormKeyDown = (e) => {
    if (e.key === 'Enter') {
      const target = e.target;
      // allow Enter on textarea to create newline
      if (target && target.tagName === 'TEXTAREA') return;
      // allow Enter when a submit button is focused
      if (document.activeElement && document.activeElement.type === 'submit') return;
      e.preventDefault();
    }
  };

  // keep old onSubmit name for compatibility with form events but we will
  // decouple final POST into handleFinalSubmit to avoid accidental submissions
  const onSubmit = (e) => {
    // prevent any native form submit
    if (e && e.preventDefault) e.preventDefault();
    // If user triggered submit before reaching final step, move to next step
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      return;
    }
    // otherwise do nothing here; final submission is handled by handleFinalSubmit
  };

  const handleFinalSubmit = async () => {
    // Validate required fields
    const newErrors = {};
    
    // Required fields validation
    if (!form.fullName?.trim()) newErrors.fullName = "Full Name is required";
    if (!form.email?.trim()) newErrors.email = "Email is required";
    if (!form.phone?.trim()) newErrors.phone = "Phone Number is required";
    if (!form.country?.trim()) newErrors.country = "Country is required";
    if (!form.tripType?.trim()) newErrors.tripType = "Trip Type is required";
    if (!form.destinations?.length) newErrors.destinations = "At least one destination is required";
    if (!form.travelStartDate) newErrors.travelStartDate = "Travel Start Date is required";
    if (!form.travelEndDate) newErrors.travelEndDate = "Travel End Date is required";
    if (!form.numAdults || parseInt(form.numAdults) < 1) newErrors.numAdults = "At least one adult is required";

    // Check for validation errors
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      alert("Please fill in all required fields");
      setCurrentStep(1);
      return;
    }

    try {
      setSubmitting(true);
      
      // Format data for submission
      const formData = {
        ...form,
        numAdults: parseInt(form.numAdults) || 0,
        numChildren: parseInt(form.numChildren) || 0,
        totalVisitors: parseInt(form.totalVisitors) || 0,
        budgetMin: parseInt(form.budgetMin) || 0,
        budgetMax: parseInt(form.budgetMax) || 0,
        // Ensure dates are in ISO format
        travelStartDate: form.travelStartDate ? new Date(form.travelStartDate).toISOString() : null,
        travelEndDate: form.travelEndDate ? new Date(form.travelEndDate).toISOString() : null,
        pickupDateTime: form.pickupDateTime ? new Date(form.pickupDateTime).toISOString() : null
      };
      
      // Debug: Log the formatted data being sent
      console.log("Form data being submitted:", formData);
      
      const res = await axios.post("http://localhost:5000/custom-packages", formData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log("Response received:", res.data);

      alert("Thank you! Our travel experts will contact you soon with your personalized Sri Lanka tour package.");

      // Reset form
      setForm({
        fullName: "", email: "", phone: "", country: "",
        destinations: [], travelStartDate: "", travelEndDate: "", durationDays: "",
        numAdults: "", numChildren: "", tripType: "",
        hotelType: "", roomType: "", specialRequirements: "",
        vehicleType: "", withDriverGuide: false, airportPickup: false,
        pickupLocation: "", pickupDateTime: "", dropLocation: "",
        budgetMin: "", budgetMax: "", currency: "USD", specialRequests: "", otherDestinations: "",
      });
      setCurrentStep(1);

      const id = res?.data?.customPackage?._id;
      if (id) {
        window.location.href = `/customize-package/${id}`;
      }
    } catch (error) {
      console.error("Submission error:", error);
      
      let errorMessage = "Failed to submit. Please try again.";
      const newErrors = {};
      
      if (error.response) {
        // Server responded with error status
        console.log("Server error response:", error.response.data);
        const serverError = error.response.data;
        
        if (serverError.message) {
          errorMessage = serverError.message;
        }
        
        // Handle validation errors from server
        if (serverError.missing && serverError.missing.length > 0) {
          errorMessage = `Missing required fields: ${serverError.missing.join(', ')}`;
          // Mark missing fields in the form
          serverError.missing.forEach(field => {
            newErrors[field] = `${field} is required`;
          });
          setErrors(newErrors);
          // Go back to first step if there are validation errors
          setCurrentStep(1);
        }

        // If it's a specific validation error
        if (serverError.errors) {
          Object.entries(serverError.errors).forEach(([field, message]) => {
            newErrors[field] = message;
          });
          setErrors(newErrors);
          setCurrentStep(1);
        }

      } else if (error.request) {
        // Network error
        console.log("Network error:", error.request);
        errorMessage = "Network error. Please check your connection and try again.";
      } else {
        // Other error
        console.log("Other error:", error.message);
        errorMessage = `Error: ${error.message}`;
      }
      
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  return (
    <div className="customize-page">
        <UnifiedNav />
      
      <div className="customize-container">
        <div className="customize-header">
          <h1 className="customize-title">Customize Your Dream Package</h1>
          <p className="customize-subtitle">
            Tell us about your perfect Sri Lankan adventure and we'll create a personalized itinerary just for you
          </p>
        </div>

        {/* Progress Steps */}
        <div className="progress-steps">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`progress-step ${currentStep >= step.id ? 'active' : ''} ${currentStep === step.id ? 'current' : ''}`}
              onClick={() => setCurrentStep(step.id)}
            >
              <div className="step-icon">{step.icon}</div>
              <div className="step-info">
                <div className="step-number">Step {step.id}</div>
                <div className="step-title">{step.title}</div>
              </div>
            </div>
          ))}
        </div>

  <form onSubmit={onSubmit} className="customize-form" onKeyDown={handleFormKeyDown}>
          {/* Step 1: Contact Information */}
          {currentStep === 1 && (
            <div className="form-section animate-in">
              <div className="section-header">
                <h2 className="section-title">Contact Information</h2>
                <p className="section-description">How can we reach you?</p>
              </div>

              <div className="form-grid-2">
                              <div className="form-group">
                <label htmlFor="fullName" className="form-label required">Full Name *</label>
                <input
                  id="fullName"
                  name="fullName"
                  value={form.fullName}
                  onChange={onChange}
                  type="text"
                  placeholder="John Smith"
                  className={`form-input ${errors.fullName ? 'error' : ''}`}
                  required
                />
                  {errors.fullName && <span className="error-message">{errors.fullName}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label required">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={onChange}
                    type="email"
                    placeholder="john@gmail.com"
                    className={`form-input ${errors.email ? 'error' : ''}`}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="form-label required">Phone Number</label>
                  <input
                    id="phone"
                    name="phone"
                    value={form.phone}
                    onChange={onChange}
                    type="tel"
                    placeholder="+44 7123 456789"
                    className={`form-input ${errors.phone ? 'error' : ''}`}
                  />
                  {errors.phone && <span className="error-message">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="country" className="form-label required">Country</label>
                  <select
                    id="country"
                    name="country"
                    value={form.country}
                    onChange={onChange}
                    className={`form-select ${errors.country ? 'error' : ''}`}
                  >
                    <option value="">Select your country...</option>
                    {countries.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {errors.country && <span className="error-message">{errors.country}</span>}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Trip Details */}
          {currentStep === 2 && (
            <div className="form-section animate-in">
              <div className="section-header">
                <h2 className="section-title">Trip Details</h2>
                <p className="section-description">Where and when would you like to travel?</p>
              </div>

              <div className="form-group">
                <label className="form-label">Select Destinations</label>
                <div className="destination-grid">
                  {destinationsList.map((destination) => (
                    <div key={destination} className="destination-card dest-with-info">
                      <label className="dest-select">
                        <input
                          type="checkbox"
                          checked={form.destinations.includes(destination)}
                          onChange={() => onToggleDestination(destination)}
                          className="destination-checkbox"
                        />
                        <span className="destination-name">{destination}</span>
                      </label>
                      <button
                        type="button"
                        className="dest-info-btn"
                        onClick={() => setActiveDestination(activeDestination === destination ? "" : destination)}
                      >
                        {activeDestination === destination ? 'Hide info' : 'Info'}
                      </button>
                      {activeDestination === destination && (
                        <div className="dest-info-card">
                          <div className="dest-info-about">{destinationInfo[destination]?.about}</div>
                          {destinationInfo[destination]?.places?.length ? (
                            <ul className="dest-places">
                              {destinationInfo[destination].places.map((p) => (
                                <li key={p}>• {p}</li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="otherDestinations" className="form-label">The other places you want to go</label>
                <textarea
                  id="otherDestinations"
                  name="otherDestinations"
                  value={form.otherDestinations}
                  onChange={onChange}
                  rows="3"
                  placeholder="Enter any additional destinations not listed above"
                  className="form-textarea"
                />
                <small className="grid-hint">Optional: List towns, landmarks, or regions</small>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label htmlFor="travelStartDate" className="form-label">Travel Start Date</label>
                  <input
                    id="travelStartDate"
                    type="date"
                    name="travelStartDate"
                    value={form.travelStartDate}
                    onChange={onDateChange}
                    min={todayISO}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="travelEndDate" className="form-label">Travel End Date</label>
                  <input
                    id="travelEndDate"
                    type="date"
                    name="travelEndDate"
                    value={form.travelEndDate}
                    onChange={onDateChange}
                    min={form.travelStartDate || todayISO}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="durationDays" className="form-label">Duration (days)</label>
                  <input
                    id="durationDays"
                    type="number"
                    name="durationDays"
                    value={form.durationDays}
                    onChange={() => {}}
                    placeholder="Auto"
                    className="form-input"
                    readOnly
                  />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label htmlFor="numAdults" className="form-label">Number of Adults</label>
                  <input
                    id="numAdults"
                    type="number"
                    name="numAdults"
                    value={form.numAdults}
                    onChange={onChange}
                    placeholder="2"
                    min="0"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="numChildren" className="form-label">Number of Children</label>
                  <input
                    id="numChildren"
                    type="number"
                    name="numChildren"
                    value={form.numChildren}
                    onChange={onChange}
                    placeholder="0"
                    min="0"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tripType" className="form-label required">Type of Trip</label>
                  <select
                    id="tripType"
                    name="tripType"
                    value={form.tripType}
                    onChange={onChange}
                    className={`form-select ${errors.tripType ? 'error' : ''}`}
                  >
                    <option value="">Select trip type...</option>
                    {tripTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {errors.tripType && <span className="error-message">{errors.tripType}</span>}
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label htmlFor="totalVisitors" className="form-label">Total Visitors</label>
                  <input
                    id="totalVisitors"
                    type="number"
                    name="totalVisitors"
                    value={Number(form.numAdults || 0) + Number(form.numChildren || 0)}
                    readOnly
                    className="form-input"
                  />
                  <small className="grid-hint">Automatically calculated as Adults + Children</small>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Preferences */}
          {currentStep === 3 && (
            <div className="form-section animate-in">
              <div className="section-header">
                <h2 className="section-title">Travel Preferences</h2>
                <p className="section-description">Customize your accommodation and transport</p>
              </div>

              <h3 className="subsection-title">Accommodation</h3>
              <div className="form-grid-3">
                <div className="form-group">
                  <label htmlFor="hotelType" className="form-label">Hotel Type</label>
                  <select
                    id="hotelType"
                    name="hotelType"
                    value={form.hotelType}
                    onChange={onChange}
                    className="form-select"
                  >
                    <option value="">Select hotel type...</option>
                    {hotelTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="roomType" className="form-label">Room Type</label>
                  <select
                    id="roomType"
                    name="roomType"
                    value={form.roomType}
                    onChange={onChange}
                    className="form-select"
                  >
                    <option value="">Select room type...</option>
                    {roomTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="specialRequirements" className="form-label">Special Requirements</label>
                  <input
                    id="specialRequirements"
                    type="text"
                    name="specialRequirements"
                    placeholder="e.g., Sea view room"
                    value={form.specialRequirements}
                    onChange={onChange}
                    className="form-input"
                  />
                </div>
              </div>

              <h3 className="subsection-title">Transport</h3>
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="vehicleType" className="form-label">Vehicle Type</label>
                  <select
                    id="vehicleType"
                    name="vehicleType"
                    value={form.vehicleType}
                    onChange={onChange}
                    className="form-select"
                  >
                    <option value="">Select vehicle...</option>
                    {vehicleTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Additional Services</label>
                  <div className="checkbox-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="withDriverGuide"
                        checked={form.withDriverGuide}
                        onChange={onChange}
                        className="form-checkbox"
                      />
                      <span>With Driver / Guide</span>
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="airportPickup"
                        checked={form.airportPickup}
                        onChange={onChange}
                        className="form-checkbox"
                      />
                      <span>Airport Pickup</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="pickupLocation" className="form-label">Pick up location</label>
                  <input
                    id="pickupLocation"
                    type="text"
                    name="pickupLocation"
                    placeholder="e.g., Hotel name or address"
                    value={form.pickupLocation}
                    onChange={onChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="pickupDateTime" className="form-label">Pick up date and time</label>
                  <input
                    id="pickupDateTime"
                    type="datetime-local"
                    name="pickupDateTime"
                    value={form.pickupDateTime}
                    onChange={onChange}
                    className="form-input"
                    min={todayISO + 'T00:00'}
                  />
                  {errors.pickupDateTime && <span className="error-message">{errors.pickupDateTime}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="dropLocation" className="form-label">Drop location</label>
                  <input
                    id="dropLocation"
                    type="text"
                    name="dropLocation"
                    placeholder="e.g., Bandaranaike International Airport"
                    value={form.dropLocation}
                    onChange={onChange}
                    className="form-input"
                  />
                </div>
              </div>

              {/* Travel Speed removed per request */}
            </div>
          )}

          {/* Step 4: Budget & Special Requests */}
          {currentStep === 4 && (
            <div className="form-section animate-in">
              <div className="section-header">
                <h2 className="section-title">Budget & Special Requests</h2>
                <p className="section-description">Help us match your budget and preferences</p>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Select Price Range</label>
                  <div className="price-range">
                      <div className="range-values">
                        <span>{form.currency || 'USD'} {Number(form.budgetMin || 0).toLocaleString()}</span>
                        <span>{form.currency || 'USD'} {Number(form.budgetMax || 0).toLocaleString()}</span>
                      </div>

                      {/* compute percent positions for filled range */}
                      {(() => {
                        const MIN = 0;
                        const MAX = 10000;
                        const minVal = Math.max(MIN, Number(form.budgetMin) || 0);
                        const maxVal = Math.min(MAX, Number(form.budgetMax) || 0 || MAX);
                        const leftPerc = ((minVal - MIN) / (MAX - MIN)) * 100;
                        const rightPerc = ((maxVal - MIN) / (MAX - MIN)) * 100;
                        const bg = `linear-gradient(90deg,#c7f0ea ${leftPerc}%, #06b6d4 ${leftPerc}%, #06b6d4 ${rightPerc}%, #c7f0ea ${rightPerc}%)`;
                        return (
                          <div className="range-wrap" style={{ background: bg }}>
                            <input
                              type="range"
                              min="0"
                              max="10000"
                              step="10"
                              value={minVal}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                const newMin = Math.min(v, Number(form.budgetMax || MAX));
                                setForm((prev) => ({ ...prev, budgetMin: newMin }));
                              }}
                            />

                            <input
                              type="range"
                              min="0"
                              max="10000"
                              step="10"
                              value={maxVal}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                const newMax = Math.max(v, Number(form.budgetMin || MIN));
                                setForm((prev) => ({ ...prev, budgetMax: newMax }));
                              }}
                            />

                            <div className="range-ticks">
                              <span>$0</span>
                              <span>$2.5k</span>
                              <span>$5k</span>
                              <span>$7.5k</span>
                              <span>$10k</span>
                            </div>
                          </div>
                        );
                      })()}

                      <div className="range-inputs" style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                        <input
                          type="number"
                          className="form-input"
                          value={form.budgetMin || 0}
                          onKeyDown={(ev) => { if (ev.key === 'Enter') ev.preventDefault(); }}
                          onChange={(e) => setForm((p) => ({ ...p, budgetMin: Number(e.target.value || 0) }))}
                          min={0}
                          max={10000}
                        />
                        <input
                          type="number"
                          className="form-input"
                          value={form.budgetMax || 0}
                          onKeyDown={(ev) => { if (ev.key === 'Enter') ev.preventDefault(); }}
                          onChange={(e) => setForm((p) => ({ ...p, budgetMax: Number(e.target.value || 0) }))}
                          min={0}
                          max={10000}
                        />
                      </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="currency" className="form-label">Currency</label>
                  <select
                    id="currency"
                    name="currency"
                    value={form.currency}
                    onChange={onChange}
                    className="form-select"
                  >
                    {currencies.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="specialRequests" className="form-label">Special Requests or Notes</label>
                <textarea
                  id="specialRequests"
                  name="specialRequests"
                  value={form.specialRequests}
                  onChange={onChange}
                  rows="5"
                  placeholder="Tell us anything special about your trip - celebrating an occasion, dietary requirements, accessibility needs, or any specific activities you'd like to include..."
                  className="form-textarea"
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="form-actions">
            {currentStep > 1 && (
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                ← Previous
              </button>
            )}
            <div className="flex-spacer"></div>
            {currentStep < 4 ? (
              <button type="button" onClick={nextStep} className="btn btn-primary">
                Next →
              </button>
            ) : (
              <button type="button" className="btn btn-submit" disabled={submitting} onClick={handleFinalSubmit}>
                {submitting ? 'Submitting...' : '✓ Create My Custom Package'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default CustomizePackage;