const express = require("express");
const multer = require("multer");
const router = express.Router();
const allBugController = require("../Controlers/allBugControllers");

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

router.get("/", allBugController.getAllBugs);
router.get('/:id', allBugController.getAllBugById);
router.patch('/:id', allBugController.updateAllBug);
router.post("/", upload.single('photo'), allBugController.addAllBug);
router.delete("/:id", allBugController.deleteAllBug);

module.exports = router;
