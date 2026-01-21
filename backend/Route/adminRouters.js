const express = require("express");
const router = express.Router();

// Insert Admin Controller
const adminControllers = require("../Controlers/adminControllers");

// Route
router.get("/", adminControllers.getAllAdmins);
router.post("/", adminControllers.addAdmins);
router.post("/login", adminControllers.loginAdmin);
router.get("/:id", adminControllers.getById);
router.put("/:id", adminControllers.updateAdmin);
router.delete("/:id", adminControllers.deleteAdmin);
// Export router
module.exports = router;