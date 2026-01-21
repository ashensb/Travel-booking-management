const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bugSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    description: { type: String, required: true },
    steps: { type: String },
    device: { type: String },
    urgency: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    category: { type: String, default: "bug" },
    photo: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Bug", bugSchema);
