const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const allComplaintSchema = new Schema({
    name: { type: String },
    email: { type: String, required: true },
    subject: { type: String },
    details: { type: String },
    incidentDateTime: { type: String },
    department: { type: String, default: 'General' },
    desiredAction: { type: String },
    category: { type: String, default: 'complaint' },
    photo: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AllComplaint", allComplaintSchema);
