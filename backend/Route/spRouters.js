const express = require("express");
const router = express.Router();

// Insert Service Provider Controller
const spController = require("../Controlers/spControllers");

// Route
router.get("/", spController.getAllServiceProviders);
router.post("/", spController.addServiceProvider);
router.post("/login", spController.loginServiceProvider);
router.get("/:id", spController.getById);
router.put("/:id", spController.updateServiceProvider);
router.delete("/:id", spController.deleteServiceProvider);
// Admin endpoint to set status
router.patch("/:id/status", spController.setServiceProviderStatus);

// Export router
module.exports = router;

