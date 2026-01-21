const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const allComplimentSchema = new Schema({
    name: { type: String },
    email: { type: String, required: true },
    message: { type: String },
    complimentTarget: { type: String },
    consentPublic: { type: Boolean, default: false },
    category: { type: String, default: 'compliment' },
    photo: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AllCompliment", allComplimentSchema);
