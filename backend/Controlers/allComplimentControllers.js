const AllCompliment = require("../Model/allComplimentModel");

const getAllCompliments = async (req, res) => {
    try {
        const allCompliments = await AllCompliment.find();
        res.status(200).json({ allCompliments });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

const addAllCompliment = async (req, res) => {
    const body = req.body || {};
    const { name, email,message, complimentTarget, consentPublic, category } = body;
    const photo = req.file ? req.file.path : null;
    // Basic validation for required fields
    const missing = [];
    if (!email) missing.push('email');
    if (missing.length) {
        return res.status(400).json({ message: 'Missing required fields', missing });
    }
    try {
        const allCompliment = new AllCompliment({ name, email, message, complimentTarget, consentPublic, category, photo });
        await allCompliment.save();
        res.status(201).json({ allCompliment });
    } catch (err) {
        res.status(500).json({ message: 'Unable to add compliment', error: err.message });
    }
};

const deleteAllCompliment = async (req, res) => {
    const id = req.params.id;
    try {
        const deleted = await AllCompliment.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: 'Compliment not found' });
        return res.status(200).json({ deleted });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to delete compliment', error: err.message });
    }
};

module.exports = { getAllCompliments, addAllCompliment, deleteAllCompliment };
