const express = require ("express");
const multer = require("multer");
const router = express.Router();
// Feedback controller
const feedbackController = require("../Controlers/feedbackControllers");

// Configure multer for file uploads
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
        // Accept only image files
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

router.get("/", feedbackController.getAllUsers);
router.post("/", upload.single('photo'), feedbackController.addUsers);
router.get("/:id", feedbackController.getById);
router.put("/:id", upload.single('photo'), feedbackController.updateUser);
router.delete("/:id", feedbackController.deleteUser);


//export
module.exports = router;