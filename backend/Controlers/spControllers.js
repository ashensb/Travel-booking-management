const ServiceProvider = require("../model/spModel");
const bcrypt = require("bcryptjs");

//DATA Display
const getAllServiceProviders = async (req, res, next) => {
    let serviceProviders;
    try {
        // Get all service providers
        serviceProviders = await ServiceProvider.find();
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error" });
    }

    // If no service providers found
    if (!serviceProviders || serviceProviders.length === 0) {
        return res.status(404).json({ message: "No service providers found" });
    }

    // Return all service providers
    return res.status(200).json({ serviceProviders });
};

//data insert
const addServiceProvider = async (req, res, next) => {
    const { name, gmail, phoneNumber, serviceType, location, category, password } = req.body;

    let serviceProvider;
    try {
        // Hash the password before saving
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
    // New service providers start as 'pending' until admin approval
    serviceProvider = new ServiceProvider({ name, gmail, phoneNumber, serviceType, location, category, password: hashedPassword, status: 'pending' });
        await serviceProvider.save();
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error", error: err.message });
    }

    //not insert service provider
    if (!serviceProvider) {
        return res.status(404).send({ message: "Unable to add service provider" });
    }
    
    // Return service provider info (without password). Note: not auto-logged-in until approved
    const spResponse = {
        _id: serviceProvider._id,
        name: serviceProvider.name,
        gmail: serviceProvider.gmail,
        phoneNumber: serviceProvider.phoneNumber,
        serviceType: serviceProvider.serviceType,
        location: serviceProvider.location,
        category: serviceProvider.category,
        userType: 'service-provider',
        status: serviceProvider.status
    };
    
    return res.status(200).json({
        message: "Service provider created successfully",
        serviceProvider: spResponse,
        autoLogin: false
    });
};

//login service provider
const loginServiceProvider = async (req, res, next) => {
    const { gmail, password } = req.body;

    let serviceProvider;
    try {
        // Find service provider by email
        serviceProvider = await ServiceProvider.findOne({ gmail: gmail });
        
        if (!serviceProvider) {
            return res.status(404).json({ message: "Service provider not found" });
        }

        // Check approval status
        if (serviceProvider.status !== 'approved') {
            return res.status(403).json({ message: 'Account pending approval. Please wait for admin approval.' });
        }

        // Check if service provider has a password stored
        if (!serviceProvider.password) {
            console.log(`Service Provider ${serviceProvider.gmail} has no password stored in database`);
            return res.status(401).json({ message: "Account setup incomplete. Please contact support." });
        }

        // Compare password with hashed password
        const isPasswordValid = await bcrypt.compare(password, serviceProvider.password);
        
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid password" });
        }

        // Login successful - return service provider info (without password)
        const spResponse = {
            _id: serviceProvider._id,
            name: serviceProvider.name,
            gmail: serviceProvider.gmail,
            phoneNumber: serviceProvider.phoneNumber,
            serviceType: serviceProvider.serviceType,
            location: serviceProvider.location,
            category: serviceProvider.category,
            userType: 'service-provider'
        };

        return res.status(200).json({ 
            message: "Login successful", 
            serviceProvider: spResponse 
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Approve or reject a service provider (admin only endpoint expected)
const setServiceProviderStatus = async (req, res, next) => {
    const id = req.params.id;
    const { status } = req.body; // expected 'approved' or 'rejected'

    if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    try {
        const update = { status };
        if (status === 'approved') update.approvedAt = new Date();
        const serviceProvider = await ServiceProvider.findByIdAndUpdate(id, update, { new: true });
        if (!serviceProvider) return res.status(404).json({ message: 'Service provider not found' });
        return res.status(200).json({ message: `Service provider ${status}`, serviceProvider });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error', error: err.message });
    }
}

//Get by id
const getById = async (req, res, next) => {
    const id = req.params.id;

    let serviceProvider;
    try {
        serviceProvider = await ServiceProvider.findById(id);
    } catch (err) {
        console.log(err);
    }

    //not available
    if (!serviceProvider) {
        return res.status(404).send({ message: "Service Provider Not Found" });
    }
    return res.status(200).json({ serviceProvider });
};

//update service provider details
const updateServiceProvider = async (req, res, next) => {
    const id = req.params.id;
    const { name, gmail, phoneNumber, serviceType, location, category } = req.body;

    let serviceProvider;

    try {
        serviceProvider = await ServiceProvider.findByIdAndUpdate(id, { 
            name: name, 
            gmail: gmail, 
            phoneNumber: phoneNumber,
            serviceType: serviceType,
            location: location,
            category: category
        }, { new: true });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error", error: err.message });
    }

    if (!serviceProvider) {
        return res.status(404).send({ message: "Unable to update Service Provider Details" });
    }
    return res.status(200).json({ serviceProvider });
};

//Delete service provider Details
const deleteServiceProvider = async (req, res, next) => {
    const id = req.params.id;

    let serviceProvider;
    try {
        serviceProvider = await ServiceProvider.findByIdAndDelete(id);
    } catch (err) {
        console.log(err);
    }

    if (!serviceProvider) {
        return res.status(404).send({ message: "Unable to delete Service Provider Details" });
    }
    return res.status(200).json({ serviceProvider });
};

exports.getAllServiceProviders = getAllServiceProviders;
exports.addServiceProvider = addServiceProvider;
exports.loginServiceProvider = loginServiceProvider;
exports.getById = getById;
exports.updateServiceProvider = updateServiceProvider;
exports.deleteServiceProvider = deleteServiceProvider;
exports.setServiceProviderStatus = setServiceProviderStatus;
