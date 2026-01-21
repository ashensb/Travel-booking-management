const AllSuggestion = require("../Model/allSuggestionModel");

const getAllSuggestions = async (req, res) => {
    try {
        const allSuggestions = await AllSuggestion.find();
        res.status(200).json({ allSuggestions });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

const addAllSuggestion = async (req, res) => {
    const body = req.body || {};
    const { name, email, title, idea, whyUseful, suggestionCategory, category } = body;
    const photo = req.file ? req.file.path : null;
    // Basic validation for required fields
    const missing = [];
    if (!email) missing.push('email');
    if (missing.length) {
        return res.status(400).json({ message: 'Missing required fields', missing });
    }
    try {
        const allSuggestion = new AllSuggestion({ name, email, title, idea, whyUseful, suggestionCategory, category, photo });
        await allSuggestion.save();
        res.status(201).json({ allSuggestion });
    } catch (err) {
        res.status(500).json({ message: 'Unable to add suggestion', error: err.message });
    }
};

const deleteAllSuggestion = async (req, res) => {
    const id = req.params.id;
    try {
        const deleted = await AllSuggestion.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: 'Suggestion not found' });
        return res.status(200).json({ deleted });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to delete suggestion', error: err.message });
    }
};

module.exports = { getAllSuggestions, addAllSuggestion, deleteAllSuggestion };
