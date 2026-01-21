const express = require("express");
const router = express.Router();
const controller = require("../controlers/customPackageController");

router.post("/", controller.createCustom);
router.get("/", controller.listCustom);
router.put("/:id/status", controller.updateStatus);
router.get("/:id", controller.getById);
router.put("/:id", controller.updateById);
router.delete("/:id", controller.deleteById);

module.exports = router;


