const package = require("../Model/packageModule");
const path = require("path");

// Normalize a stored file path into a web path under '/uploads/...'
function normalizePhotoPath(p) {
    if (!p || typeof p !== 'string') return p;
    // Ensure forward slashes
    let normalized = p.replace(/\\/g, '/');
    // If absolute, trim up to 'uploads/'
    const idx = normalized.toLowerCase().lastIndexOf('/uploads/');
    if (idx !== -1) {
        normalized = normalized.substring(idx + 1); // drop leading slash before 'uploads'
    }
    // If it still does not start with 'uploads/', try to extract filename
    if (!normalized.startsWith('uploads/')) {
        const base = path.basename(normalized);
        normalized = `uploads/${base}`;
    }
    return normalized;
}

function normalizePhotosArray(list) {
    if (!Array.isArray(list)) return [];
    return list.map(normalizePhotoPath).filter(Boolean);
}

// helper: generate next auto-increment-ish packageId (max + 1)
async function generateNextPackageId() {
    const latest = await package.findOne({}, { packageId: 1 }).sort({ packageId: -1 }).lean();
    const next = latest && typeof latest.packageId === 'number' ? latest.packageId + 1 : 1;
    return next;
}

const getAllpackage = async (req, res, next)=>{
   
    const { type } = req.query;
    let  packages;
    //Get all packages (optionally filter by packageType)
    try{
        const query = type ? { packageType: String(type) } : {};
        packages = await package.find(query);

    }catch (err){
        console.log(err);
    }
    //not found
    if(!packages){
        return res.status(404).json({message:"User not found"});
    }
    // Display all packages with normalized photo paths (covers legacy saved paths)
    const serialized = packages.map((p) => {
        const obj = p.toObject ? p.toObject() : p;
        obj.photos = normalizePhotosArray(obj.photos);
        if (obj.photo) obj.photo = normalizePhotoPath(obj.photo);
        return obj;
    });
    return res.status(200).json({mpackages: serialized});
    
};

// get available package types (return full enum from schema)
const getPackageTypes = async (req, res, next) => {
    try {
        const enumTypes = Array.isArray(package.schema?.path('packageType')?.enumValues)
            ? package.schema.path('packageType').enumValues
            : [];
        return res.status(200).json({ types: enumTypes });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error fetching package types" });
    }
};

// data Insert (auto-generate packageId)
const addpackages = async (req, res, next)=>{

    const { packageType, packageName, Description, Destination, Duration, Price, vehicleType, maxVisitors } = req.body;
    
    // Parse destinations if it's a JSON string
    let destinations = [];
    if (typeof Destination === 'string' && Destination.startsWith('[')) {
      try {
        destinations = JSON.parse(Destination);
      } catch (e) {
        return res.status(400).json({ message: "Invalid destinations format" });
      }
    } else if (Array.isArray(Destination)) {
      destinations = Destination;
    } else if (Destination) {
      destinations = [Destination];
    }
    
    // Get photo paths if uploaded (store as 'uploads/<filename>')
    const photos = Array.isArray(req.files) && req.files.length > 0
        ? req.files.map(f => normalizePhotoPath(f.filename ? `uploads/${f.filename}` : f.path))
        : [];

    // Validate required fields (packageId removed; it will be generated)
    if (!packageType || !packageName || !Description || destinations.length === 0 || !Duration || !Price || !vehicleType || !maxVisitors) {
        return res.status(400).json({
            message: "All fields are required",
            missing: {
                packageType: !packageType,
                packageName: !packageName,
                Description: !Description,
                Destination: destinations.length === 0,
                Duration: !Duration,
                Price: !Price,
                vehicleType: !vehicleType,
                maxVisitors: !maxVisitors
            }
        });
    }

    let packages;

    try{
        const nextId = await generateNextPackageId();
        packages = new package({
            packageType: String(packageType).trim(),
            packageName: String(packageName).trim(),
            packageId: nextId,
            Description: String(Description).trim(),
            Destination: destinations.map(d => String(d).trim()),
            Duration: String(Duration).trim(),
            Price: String(Price).trim(),
            photos,
            vehicleType: String(vehicleType).trim(),
            maxVisitors: parseInt(maxVisitors)
        });

        await packages.save();

    }catch(err){
        console.log("Error saving package:", err);
        return res.status(500).json({message:"Error saving package", error: err.message});
    }
    // not insert packages
    if (!packages){
        return res.status(404).json({message:"Unable to add packages"});
    }
    // Normalize before returning
    const obj = packages.toObject ? packages.toObject() : packages;
    obj.photos = normalizePhotosArray(obj.photos);
    if (obj.photo) obj.photo = normalizePhotoPath(obj.photo);
    return res.status(200).json({packages: obj});

};

// get by Mongo _id
const getById = async (req, res, next)=>{

    const id = req.params.id;

    let packages;

    try{
        packages = await package.findById(id);

    }catch(err) {
        console.log(err);
    }

    //not available packages
    if (!packages){
        return res.status(404).json({message:"package not avalibale"});
    }
    // normalize before returning
    const obj = packages.toObject ? packages.toObject() : packages;
    obj.photos = normalizePhotosArray(obj.photos);
    if (obj.photo) obj.photo = normalizePhotoPath(obj.photo);
    return res.status(200).json({packages: obj});


}
// get by packageId (numeric)
const getByPackageId = async (req, res, next) => {
    const pid = parseInt(req.params.packageId);
    if (Number.isNaN(pid)) {
        return res.status(400).json({ message: "Invalid packageId" });
    }

    try {
        const found = await package.findOne({ packageId: pid });
        if (!found) return res.status(404).json({ message: "package not available" });
        const obj = found.toObject ? found.toObject() : found;
        obj.photos = normalizePhotosArray(obj.photos);
        if (obj.photo) obj.photo = normalizePhotoPath(obj.photo);
        return res.status(200).json({ packages: obj });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error fetching package", error: err.message });
    }
};
// update by Mongo _id
const updatePackage = async (req, res, next)=>{

    const id = req.params.id;
    const {packageType,packageName,packageId,Description,Destination,Duration,Price, vehicleType, maxVisitors}= req.body;
    
    // Parse destinations if it's a JSON string
    let destinations = [];
    if (typeof Destination === 'string' && Destination.startsWith('[')) {
      try {
        destinations = JSON.parse(Destination);
      } catch (e) {
        return res.status(400).json({ message: "Invalid destinations format" });
      }
    } else if (Array.isArray(Destination)) {
      destinations = Destination;
    } else if (Destination) {
      destinations = [Destination];
    }
    
    // Get photo paths if uploaded
    const uploadedPhotos = Array.isArray(req.files) && req.files.length > 0
        ? req.files.map(f => normalizePhotoPath(f.filename ? `uploads/${f.filename}` : f.path))
        : [];

    // Parse keepPhotos list from body (JSON string)
    let keepPhotos = undefined;
    if (typeof req.body.keepPhotos === 'string') {
        try {
            const parsed = JSON.parse(req.body.keepPhotos);
            if (Array.isArray(parsed)) {
                keepPhotos = parsed.filter(p => typeof p === 'string');
            }
        } catch (_) {
            // ignore parse errors -> treat as undefined
        }
    }

    // Validate required fields (packageId not required to update by _id)
    if (!packageType || !packageName || !Description || destinations.length === 0 || !Duration || !Price || !vehicleType || !maxVisitors) {
        return res.status(400).json({
            message: "All fields are required",
            missing: {
                packageType: !packageType,
                packageName: !packageName,
                Description: !Description,
                Destination: destinations.length === 0,
                Duration: !Duration,
                Price: !Price,
                vehicleType: !vehicleType,
                maxVisitors: !maxVisitors
            }
        });
    }

    let  packages;

    try{
        // Load existing to merge photos if needed
        const existing = await package.findById(id);
        if (!existing) {
            return res.status(404).json({message:"Package not found"});
        }

        // Determine next photos: either provided keepPhotos, or existing
        let nextPhotos = Array.isArray(keepPhotos) ? keepPhotos : (Array.isArray(existing.photos) ? existing.photos : []);
        nextPhotos = normalizePhotosArray(nextPhotos);
        if (uploadedPhotos && uploadedPhotos.length > 0) {
            nextPhotos = nextPhotos.concat(uploadedPhotos);
        }

        // Prepare update data
        const updateData = {
            packageType: String(packageType).trim(),
            packageName: packageName.trim(),
            Description: Description.trim(),
            Destination: destinations.map(d => String(d).trim()),
            Duration: Duration.trim(),
            Price: Price.trim(),
            vehicleType: String(vehicleType).trim(),
            maxVisitors: parseInt(maxVisitors),
            photos: nextPhotos
        };

        packages = await package.findByIdAndUpdate(id, updateData, { new: true });

    }catch(err) {
        console.log("Error updating package:", err);
        return res.status(500).json({message:"Error updating package", error: err.message});
    }
     //not available packages
    if (!packages){
        return res.status(404).json({message:"Package not found or unable to update"});
    }
    // Normalize before returning
    const obj = packages.toObject ? packages.toObject() : packages;
    obj.photos = normalizePhotosArray(obj.photos);
    if (obj.photo) obj.photo = normalizePhotoPath(obj.photo);
    return res.status(200).json({packages: obj});

};

// update by packageId (numeric)
const updatePackageByPackageId = async (req, res, next) => {
    const pid = parseInt(req.params.packageId);
    if (Number.isNaN(pid)) {
        return res.status(400).json({ message: "Invalid packageId" });
    }

    const { packageType, packageName, Description, Destination, Duration, Price, vehicleType, maxVisitors } = req.body;
    
    // Parse destinations if it's a JSON string
    let destinations = [];
    if (typeof Destination === 'string' && Destination.startsWith('[')) {
      try {
        destinations = JSON.parse(Destination);
      } catch (e) {
        return res.status(400).json({ message: "Invalid destinations format" });
      }
    } else if (Array.isArray(Destination)) {
      destinations = Destination;
    } else if (Destination) {
      destinations = [Destination];
    }
    
    const uploadedPhotos = Array.isArray(req.files) && req.files.length > 0
        ? req.files.map(f => normalizePhotoPath(f.filename ? `uploads/${f.filename}` : f.path))
        : [];

    let keepPhotos = undefined;
    if (typeof req.body.keepPhotos === 'string') {
        try {
            const parsed = JSON.parse(req.body.keepPhotos);
            if (Array.isArray(parsed)) {
                keepPhotos = parsed.filter(p => typeof p === 'string');
            }
        } catch (_) {}
    }

    if (!packageType || !packageName || !Description || destinations.length === 0 || !Duration || !Price || !vehicleType || !maxVisitors) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const existing = await package.findOne({ packageId: pid });
        if (!existing) return res.status(404).json({ message: "Package not found" });

        let nextPhotos = Array.isArray(keepPhotos) ? keepPhotos : (Array.isArray(existing.photos) ? existing.photos : []);
        nextPhotos = normalizePhotosArray(nextPhotos);
        if (uploadedPhotos && uploadedPhotos.length > 0) {
            nextPhotos = nextPhotos.concat(uploadedPhotos);
        }

        const updateData = {
            packageType: String(packageType).trim(),
            packageName: String(packageName).trim(),
            Description: String(Description).trim(),
            Destination: destinations.map(d => String(d).trim()),
            Duration: String(Duration).trim(),
            Price: String(Price).trim(),
            vehicleType: String(vehicleType).trim(),
            maxVisitors: parseInt(maxVisitors),
            photos: nextPhotos
        };

        const updated = await package.findOneAndUpdate({ packageId: pid }, updateData, { new: true });
        if (!updated) return res.status(404).json({ message: "Package not found or unable to update" });
        const obj = updated.toObject ? updated.toObject() : updated;
        obj.photos = normalizePhotosArray(obj.photos);
        if (obj.photo) obj.photo = normalizePhotoPath(obj.photo);
        return res.status(200).json({ packages: obj });
    } catch (err) {
        console.log("Error updating package by packageId:", err);
        return res.status(500).json({ message: "Error updating package", error: err.message });
    }
};

// delete by Mongo _id
    const deletePackage  = async (req, res, next)=>{
    const id = req.params.id;   

    let  packages;

    try{
        packages= await package.findByIdAndDelete(id)
    }catch(err) {
        console.log(err);
    }
    
    //not available packages
    if (!packages){
        return res.status(404).json({message:"Unable to delete package details"});
    }
    return res.status(200).json({packages});

};

// delete by packageId (numeric)
const deletePackageByPackageId = async (req, res, next) => {
    const pid = parseInt(req.params.packageId);
    if (Number.isNaN(pid)) {
        return res.status(400).json({ message: "Invalid packageId" });
    }

    try {
        const deleted = await package.findOneAndDelete({ packageId: pid });
        if (!deleted) return res.status(404).json({ message: "Unable to delete package details" });
        return res.status(200).json({ packages: deleted });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Error deleting package", error: err.message });
    }
};

exports.getAllpackage= getAllpackage;
exports.addpackages= addpackages;
exports.getById= getById;
exports.getByPackageId = getByPackageId;
exports.updatePackage= updatePackage;
exports.updatePackageByPackageId = updatePackageByPackageId;
exports.deletePackage= deletePackage;
exports.deletePackageByPackageId = deletePackageByPackageId;
exports.getPackageTypes = getPackageTypes;