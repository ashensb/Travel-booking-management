const AllComplaint = require("../Model/allComplaintModel");

const getAllComplaints = async (req, res) => {
    try {
        const allComplaints = await AllComplaint.find();
        res.status(200).json({ allComplaints });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

const getAllComplaintById = async (req, res) => {
    const id = req.params.id;
    try {
        const complaint = await AllComplaint.findById(id);
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
        return res.status(200).json({ allComplaint: complaint });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to fetch complaint', error: err.message });
    }
};

const updateAllComplaint = async (req, res) => {
    const id = req.params.id;
    const body = req.body || {};
    try {
        const updated = await AllComplaint.findByIdAndUpdate(id, body, { new: true });
        if (!updated) return res.status(404).json({ message: 'Complaint not found' });
        return res.status(200).json({ allComplaint: updated });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to update complaint', error: err.message });
    }
};

const addAllComplaint = async (req, res) => {
    const body = req.body || {};
    const { name, email, subject, details, incidentDateTime, department, desiredAction, category } = body;
    const photo = req.file ? req.file.path : null;
    // Basic validation for required fields
    const missing = [];
    if (!email) missing.push('email');
    if (missing.length) {
        return res.status(400).json({ message: 'Missing required fields', missing });
    }
    try {
        const allComplaint = new AllComplaint({ name, email, subject, details, incidentDateTime, department, desiredAction, category, photo });
        await allComplaint.save();
        res.status(201).json({ allComplaint });
    } catch (err) {
        res.status(500).json({ message: 'Unable to add complaint', error: err.message });
    }
};

const deleteAllComplaint = async (req, res) => {
    const id = req.params.id;
    try {
        const deleted = await AllComplaint.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: 'Complaint not found' });
        return res.status(200).json({ deleted });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to delete complaint', error: err.message });
    }
};

module.exports = { getAllComplaints, getAllComplaintById, addAllComplaint, deleteAllComplaint, updateAllComplaint };
