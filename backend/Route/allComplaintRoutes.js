const express = require("express");
const multer = require("multer");
const router = express.Router();
const allComplaintController = require("../Controlers/allComplaintControllers");

const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadsDir = path.join(__dirname, '..', 'uploads');
        
        // Create uploads directory if it doesn't exist
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }
        
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 }
});

router.get("/", allComplaintController.getAllComplaints);
router.get('/:id', allComplaintController.getAllComplaintById);
router.patch('/:id', allComplaintController.updateAllComplaint);
router.post("/", upload.single('photo'), allComplaintController.addAllComplaint);
router.delete("/:id", allComplaintController.deleteAllComplaint);

module.exports = router;
