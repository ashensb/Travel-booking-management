const express = require("express");
const router = express.Router();

//insert model
const booking = require("../Model/bookingModel");

//insert booking controler
const bookingController = require("../Controlers/bookingControllers");

router.get("/",bookingController.getAllBooking);
router.post("/",bookingController.addBooking);
router.get("/:id",bookingController.getById);
router.put("/:id",bookingController.updateBooking);
router.delete("/:id",bookingController.deleteBooking);


//export
module.exports = router;