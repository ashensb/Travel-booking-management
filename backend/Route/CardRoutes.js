const express = require("express");
const router = express.Router();
const CardController = require("../Controlers/CardControllers");

// Card routes
router.get("/user/:userId", CardController.getUserCards);
router.post("/", CardController.addCard);
router.get("/:id", CardController.getCardById);
router.put("/:id", CardController.updateCard);
router.delete("/:id", CardController.deleteCard);

module.exports = router;
