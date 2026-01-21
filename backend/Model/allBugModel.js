const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const allBugSchema = new Schema({
    name: { type: String },
    email: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    device: { type: String },
    urgency: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    category: { type: String, default: "bug" },
    photo: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AllBug", allBugSchema);
