const CustomPackage = require("../Model/customPackage");

// Test endpoint to verify backend is working
const testEndpoint = async (req, res) => {
  try {
    console.log("Test endpoint called");
    res.status(200).json({ 
      message: "Custom package backend is working", 
      timestamp: new Date().toISOString(),
      method: req.method,
      body: req.body 
    });
  } catch (err) {
    console.error("Test endpoint error:", err);
    res.status(500).json({ message: "Test endpoint error", error: err.message });
  }
};

// Create new custom package request
const createCustom = async (req, res) => {
  try {
    console.log("Received request to create custom package");
    console.log("Request body:", req.body);
    console.log("Request headers:", req.headers);
    
    const body = req.body || {};
    const required = ["fullName","email","phone","country","tripType"];
    const missing = required.filter(k => !body[k]);
    
    console.log("Required fields check:", required);
    console.log("Missing fields:", missing);
    
    if (missing.length) {
      console.log("Missing required fields:", missing);
      return res.status(400).json({ message: "Missing required fields", missing });
    }

    // Date validation and duration calc
    let travelStartDate = body.travelStartDate ? new Date(body.travelStartDate) : undefined;
    let travelEndDate = body.travelEndDate ? new Date(body.travelEndDate) : undefined;
    if (travelStartDate) {
      const today = new Date();
      today.setHours(0,0,0,0);
      if (travelStartDate < today) {
        return res.status(400).json({ message: "Start date cannot be in the past" });
      }
    }
    let durationDays = body.durationDays != null ? parseInt(body.durationDays) : undefined;
    if (travelStartDate && travelEndDate) {
      if (!(travelEndDate > travelStartDate)) {
        return res.status(400).json({ message: "End date must be after start date" });
      }
      const ms = travelEndDate - travelStartDate;
      durationDays = Math.ceil(ms / (1000 * 60 * 60 * 24));
    }

    const payload = {
      fullName: String(body.fullName).trim(),
      email: String(body.email).trim(),
      phone: String(body.phone).trim(),
      country: String(body.country).trim(),
      destinations: Array.isArray(body.destinations) ? body.destinations.map(String) : [],
      otherDestinations: body.otherDestinations ? String(body.otherDestinations) : undefined,
      travelStartDate,
      travelEndDate,
      durationDays,
      numAdults: body.numAdults != null ? parseInt(body.numAdults) : 0,
      numChildren: body.numChildren != null ? parseInt(body.numChildren) : 0,
      totalVisitors: body.totalVisitors != null ? parseInt(body.totalVisitors) : ((parseInt(body.numAdults||0) || 0) + (parseInt(body.numChildren||0) || 0)),
      tripType: String(body.tripType).trim(),
      hotelType: body.hotelType ? String(body.hotelType).trim() : undefined,
      roomType: body.roomType ? String(body.roomType).trim() : undefined,
      specialRequirements: body.specialRequirements ? String(body.specialRequirements) : undefined,
      vehicleType: body.vehicleType ? String(body.vehicleType).trim() : undefined,
  withDriverGuide: Boolean(body.withDriverGuide),
  airportPickup: Boolean(body.airportPickup),
      pickupLocation: body.pickupLocation ? String(body.pickupLocation).trim() : undefined,
      pickupDateTime: body.pickupDateTime ? new Date(body.pickupDateTime) : undefined,
      dropLocation: body.dropLocation ? String(body.dropLocation).trim() : undefined,
      budgetMin: body.budgetMin != null ? Number(body.budgetMin) : undefined,
      budgetMax: body.budgetMax != null ? Number(body.budgetMax) : undefined,
      currency: body.currency ? String(body.currency).trim() : undefined,
      specialRequests: body.specialRequests ? String(body.specialRequests) : undefined,
    };

    // Validate pickupDateTime rules
    if (payload.pickupDateTime) {
      const now = new Date();
      if (payload.pickupDateTime < now) {
        return res.status(400).json({ message: 'Pickup date/time cannot be in the past' });
      }
      // If travelStartDate is set, pickup must be on the same calendar day as start date
      if (payload.travelStartDate) {
        const start = new Date(payload.travelStartDate);
        const pickup = new Date(payload.pickupDateTime);
        const sameDay = start.getFullYear() === pickup.getFullYear() &&
                       start.getMonth() === pickup.getMonth() &&
                       start.getDate() === pickup.getDate();
        if (!sameDay) {
          return res.status(400).json({ message: 'Pickup must be on the Travel Start Date' });
        }
      }
      if (payload.travelEndDate && payload.pickupDateTime > payload.travelEndDate) {
        return res.status(400).json({ message: 'Pickup must be on or before trip end date' });
      }
    }
    if (payload.airportPickup && !payload.pickupDateTime) {
      return res.status(400).json({ message: 'Pickup date/time is required when Airport Pickup is selected' });
    }

    console.log("Creating custom package with payload:", payload);
    const created = await CustomPackage.create(payload);
    console.log("Custom package created successfully:", created);
    return res.status(201).json({ message: "Custom package submitted", customPackage: created });
  } catch (err) {
    console.error("Error creating custom package:", err);
    console.error("Error details:", err.message);
    console.error("Error stack:", err.stack);
    return res.status(500).json({ message: "Error creating custom package", error: err.message });
  }
};

// List all custom package requests
const listCustom = async (req, res) => {
  try {
    const list = await CustomPackage.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ customPackages: list });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error fetching custom packages" });
  }
};

// Update status approve/reject
const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    let { status } = req.body || {};
    const raw = String(status || '').toLowerCase().trim();
    // normalize common variants from UI like 'approve'/'reject'
    const normalized = raw === 'approve' ? 'approved' : raw === 'reject' ? 'rejected' : raw;
    if (!['approved','rejected','pending'].includes(normalized)) {
      return res.status(400).json({ message: "Invalid status", allowed: ['approved','rejected','pending'] });
    }
    const updated = await CustomPackage.findByIdAndUpdate(id, { status: normalized }, { new: true });
    if (!updated) return res.status(404).json({ message: "Not found" });
    return res.status(200).json({ customPackage: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error updating status" });
  }
};

module.exports = { testEndpoint, createCustom, listCustom, updateStatus };
// Get by id
const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await CustomPackage.findById(id).lean();
    if (!item) return res.status(404).json({ message: 'Not found' });
    return res.status(200).json({ customPackage: item });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Error fetching item' });
  }
};

// Update by id (only when pending)
const updateById = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await CustomPackage.findById(id);
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (existing.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot edit once reviewed' });
    }
  const updatable = [
      'fullName','email','phone','country','destinations','travelStartDate','travelEndDate','durationDays','numAdults','numChildren','totalVisitors','tripType','hotelType','roomType','specialRequirements','vehicleType','withDriverGuide','airportPickup','budgetMin','budgetMax','currency','specialRequests'
    ];
    // include new transport fields
  updatable.push('pickupLocation','pickupDateTime','dropLocation','otherDestinations');
    const data = {};
    updatable.forEach((k) => { if (k in req.body) data[k] = req.body[k]; });
    // server-side date rules on update
    if (data.travelStartDate) data.travelStartDate = new Date(data.travelStartDate);
    if (data.travelEndDate) data.travelEndDate = new Date(data.travelEndDate);
    if (data.pickupDateTime) data.pickupDateTime = new Date(data.pickupDateTime);
    if (data.travelStartDate) {
      const today = new Date(); today.setHours(0,0,0,0);
      if (data.travelStartDate < today) {
        return res.status(400).json({ message: 'Start date cannot be in the past' });
      }
    }
    const start = data.travelStartDate || existing.travelStartDate;
    const end = data.travelEndDate || existing.travelEndDate;
    if (start && end) {
      if (!(end > start)) {
        return res.status(400).json({ message: 'End date must be after start date' });
      }
      const ms = end - start;
      data.durationDays = Math.ceil(ms / (1000 * 60 * 60 * 24));
    }
    const updated = await CustomPackage.findByIdAndUpdate(id, data, { new: true });
    return res.status(200).json({ customPackage: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Error updating item' });
  }
};

// Delete by id (only when pending or rejected)
const deleteById = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await CustomPackage.findById(id);
    if (!existing) return res.status(404).json({ message: 'Not found' });
    if (existing.status !== 'pending' && existing.status !== 'rejected') {
      return res.status(400).json({ message: 'Can only delete pending or rejected packages' });
    }
    await CustomPackage.findByIdAndDelete(id);
    return res.status(200).json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Error deleting item' });
  }
};

module.exports.getById = getById;
module.exports.updateById = updateById;
module.exports.deleteById = deleteById;
// removed


