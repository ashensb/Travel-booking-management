const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const allReviewSchema = new Schema({
    name: { type: String },
    email: { type: String, required: true },
    rating: { type: Number, required: true },
    message: { type: String, required: true },
    photo: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AllReview", allReviewSchema);
