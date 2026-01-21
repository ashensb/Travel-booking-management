const AllReview = require("../Model/allReviewModel");

const getAllReviews = async (req, res) => {
    try {
        let allReviews = await AllReview.find();
        // Normalize photo path for frontend
        allReviews = allReviews.map(r => {
            let photo = r.photo || '';
            if (photo) {
                // Remove any leading backend path, keep only uploads/filename or filename
                photo = String(photo).replace(/^.*uploads[\\\/]/, 'uploads/');
            }
            return { ...r.toObject(), photo };
        });
        res.status(200).json({ allReviews });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

const addAllReview = async (req, res) => {
    const body = req.body || {};
    const { name, email, rating, message } = body;
    const photo = req.file ? 'uploads/' + req.file.filename : null;
    
    console.log('Received review data:', { name, email, rating, message, photo }); // Debug log
    
    // Basic validation for required fields
    const missing = [];
    if (!email) missing.push('email');
    if (!message) missing.push('message');
    if (!rating) missing.push('rating');
    if (missing.length) {
        return res.status(400).json({ message: 'Missing required fields', missing });
    }
    
    try {
        const allReview = new AllReview({ name, email, rating, message, photo });
        await allReview.save();
        console.log('Review saved successfully:', allReview._id); // Debug log
        res.status(201).json({ allReview });
    } catch (err) {
        console.error('Error saving review:', err); // Debug log
        res.status(500).json({ message: 'Unable to add review', error: err.message });
    }
};

const updateAllReview = async (req, res) => {
    const id = req.params.id;
    const body = req.body || {};
    const { name, email, rating, message } = body;
    const photo = req.file ? 'uploads/' + req.file.filename : undefined;

    try {
        const updateData = { name, email, rating, message };
        if (photo) updateData.photo = photo;
        const allReview = await AllReview.findByIdAndUpdate(id, updateData, { new: true });
        if (!allReview) return res.status(404).json({ message: 'Review not found' });
        res.status(200).json({ allReview });
    } catch (err) {
        res.status(500).json({ message: 'Unable to update review', error: err.message });
    }
};

const deleteAllReview = async (req, res) => {
    const id = req.params.id;
    try {
        const deleted = await AllReview.findByIdAndDelete(id);
        if (!deleted) return res.status(404).json({ message: 'Review not found' });
        return res.status(200).json({ deleted });
    } catch (err) {
        return res.status(500).json({ message: 'Unable to delete review', error: err.message });
    }
};

module.exports = { getAllReviews, addAllReview, updateAllReview, deleteAllReview };
