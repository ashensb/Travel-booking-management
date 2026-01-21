const express = require("express");
const router = express.Router();

// Insert User Controller
const userController = require("../Controlers/userControllers");

// Route
router.get("/", userController.getAllUsers);
router.post("/", userController.addUsers);
router.post("/login", userController.loginUser);
router.get("/:id", userController.getById);
router.put("/:id", userController.updateUser);
router.delete("/:id", userController.deleteUser);
// Export router
module.exports = router;
