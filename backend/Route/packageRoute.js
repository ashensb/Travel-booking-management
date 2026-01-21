const express= require("express");
const router= express.Router();
//Insert models
const package = require("../Model/packageModule");
//Insert user Controller
const packageController = require("../controlers/packageControlers");

router.get("/",packageController.getAllpackage);
router.get("/types", packageController.getPackageTypes);
router.post("/",packageController.addpackages);
// Access by Mongo _id
router.get("/mongo/:id",packageController.getById);
router.put("/mongo/:id",packageController.updatePackage);
router.delete("/mongo/:id",packageController.deletePackage);
// Access by numeric packageId
router.get("/by-package-id/:packageId", packageController.getByPackageId);
router.put("/by-package-id/:packageId", packageController.updatePackageByPackageId);
router.delete("/by-package-id/:packageId", packageController.deletePackageByPackageId);

//export
module.exports= router;