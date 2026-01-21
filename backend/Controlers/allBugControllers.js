const AllBug = require("../Model/allBugModel");

const getAllBugs = async (req, res) => {
    try {
        const allBugs = await AllBug.find();
        res.status(200).json({ allBugs });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

const getAllBugById = async (req, res) => {
    const id = req.params.id;
    try {
        const bug = await AllBug.findById(id);
        if (!bug) return res.status(404).json({ message: 'Bug not found' });
        return res.status(200).json({ allBug: bug });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to fetch bug', error: err.message });
    }
};

const addAllBug = async (req, res) => {
    const body = req.body || {};
    const { name, email, title, description, steps, device, urgency, category } = body;
    const photo = req.file ? req.file.filename : null;
    // Basic validation for required fields
    const missing = [];
    if (!email) missing.push('email');
    if (!title) missing.push('title');
    if (!description) missing.push('description');
    if (missing.length) {
        return res.status(400).json({ message: 'Missing required fields', missing });
    }
    try {
        const allBug = new AllBug({ name, email, title, description, device, urgency, category, photo });
        await allBug.save();
        res.status(201).json({ allBug });
    } catch (err) {
        res.status(500).json({ message: 'Unable to add bug', error: err.message });
    }
};

const deleteAllBug = async (req, res) => {
    const id = req.params.id;
    try {
        const deleted = await AllBug.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: 'Bug not found' });
        return res.status(200).json({ deleted });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to delete bug', error: err.message });
    }
};

const updateAllBug = async (req, res) => {
    const id = req.params.id;
    const body = req.body || {};
    const allowed = ['status', 'priority', 'notes'];
    const updates = {};
    for (const k of allowed) {
        if (k in body) updates[k] = body[k];
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: 'No valid fields provided to update' });
    }

    try {
        const updated = await AllBug.findByIdAndUpdate(id, { $set: updates }, { new: true });
        if (!updated) return res.status(404).json({ message: 'Bug not found' });
        return res.status(200).json({ allBug: updated });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to update bug', error: err.message });
    }
};

module.exports = { getAllBugs, getAllBugById, addAllBug, deleteAllBug, updateAllBug };
