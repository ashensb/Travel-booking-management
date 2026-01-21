const express = require("express");
const router = express.Router();
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    if (payload.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

//insert model
const Payment = require("../Model/PaymentModel");
//insert PaymentController
const PaymentController = require("../Controlers/PaymentControllers");



router.get("/", PaymentController.getAllPayments);
router.post("/", PaymentController.addPayments);

// User-specific routes (must come before generic ":id" routes)
router.get("/user/:userId", PaymentController.getUserPayments);
router.put("/user/:id", PaymentController.updateUserPayment);
router.delete("/user/:id", PaymentController.deleteUserPayment);

// Generic ID routes
router.get("/:id", PaymentController.getById);
router.put("/:id", PaymentController.updatePayment);
router.delete("/:id", PaymentController.deletePayment);

// Admin routes
router.put("/admin/:id/status", requireAdmin, PaymentController.updatePaymentStatus);


//export
module.exports = router ;
