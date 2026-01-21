const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const allSuggestionSchema = new Schema({
    name: { type: String },
    email: { type: String, required: true },
    title: { type: String },
    idea: { type: String },
    whyUseful: { type: String },
    suggestionCategory: { type: String, default: 'Design' },
    category: { type: String, default: 'suggestion' },
    photo: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AllSuggestion", allSuggestionSchema);
