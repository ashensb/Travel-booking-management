const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const customPackageSchema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  country: { type: String, required: true },

  destinations: { type: [String], default: [] },
  otherDestinations: { type: String },
  travelStartDate: { type: Date },
  travelEndDate: { type: Date },
  durationDays: { type: Number },
  numAdults: { type: Number, default: 0 },
  numChildren: { type: Number, default: 0 },
  totalVisitors: { type: Number, default: 0 },
  tripType: { type: String, enum: [
    'Honeymoon','Family','Adventure','Cultural','Beach','Solo'
  ], required: true },

  hotelType: { type: String, enum: ['Budget','Standard','Luxury'] },
  roomType: { type: String, enum: ['Single','Double','Family','Suite'] },
  specialRequirements: { type: String },

  vehicleType: { type: String, enum: ['Car','Van','Mini Bus'] },
  withDriverGuide: { type: Boolean, default: false },
  airportPickup: { type: Boolean, default: false },

  // Transport extras
  pickupLocation: { type: String },
  pickupDateTime: { type: Date },
  dropLocation: { type: String },


  budgetMin: { type: Number },
  budgetMax: { type: Number },
  currency: { type: String, enum: ['USD','GBP','EUR','LKR'] },

  specialRequests: { type: String },

  status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("customPackage", customPackageSchema);
// removed


