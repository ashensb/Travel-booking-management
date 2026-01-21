const Bug = require("../Model/bugModel");

const getAllBugs = async (req, res) => {
    try {
        const bugs = await Bug.find();
        res.status(200).json({ bugs });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};


const addBug = async (req, res) => {
    const body = req.body || {};
    console.log('Received bug report POST:', body);
    if (req.file) {
        console.log('Received file:', req.file.originalname, req.file.path);
    }

    const { name, email, rating, title, description, steps, device, urgency, category } = body;
    const photo = req.file ? req.file.path : null;

    // Basic validation for required fields
    const missing = [];
    if (!email) missing.push('email');
    if (!title) missing.push('title');
    if (!description) missing.push('description');
    if (missing.length) {
        console.warn('Validation failed, missing fields:', missing);
        return res.status(400).json({ message: 'Missing required fields', missing });
    }

    try {
        const bug = new Bug({ name, email, rating, title, description, steps, device, urgency, category, photo });
        await bug.save();
        console.log('Bug saved:', bug);
        res.status(201).json({ bug });
    } catch (err) {
        console.error('Error saving bug:', err);
        res.status(500).json({ message: 'Unable to add bug', error: err.message });
    }
};

module.exports = { getAllBugs, addBug };
