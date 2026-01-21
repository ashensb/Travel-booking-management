const Admin = require("../Model/adminModel");
const bcrypt = require("bcryptjs");
//DATA Display
const getAllAdmins = async (req, res, next) => {
    let Admin;
    try {
        // Get all Admins
        admins = await Admin.find();
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error" });
    }

    // If no admin found
    if (!admins || admins.length === 0) {
        return res.status(404).json({ message: "No admins found" });
    }

    // Return all admins
    return res.status(200).json({ admins });
};
//data insert
const addAdmins = async (req,res,next)=>{

const {name,gmail,phoneNumber,password}= req.body;

let admins; 
    try{
        // Hash the password before saving
        const saltRounds = 10;
        const hashedPassword = password ? await bcrypt.hash(password, saltRounds) : await bcrypt.hash('admin123', saltRounds);
        
        admins = new Admin({name,gmail,phoneNumber,password:hashedPassword});
        await admins.save();
    }catch(err) {
        console.log(err);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
    //not insert admins
    if (!admins){
        return res.status(404).send({message:"Unable to add admins"});
    }
    return res.status(200).json({admins});
};

// Admin login
const loginAdmin = async (req, res, next) => {
    const { gmail, password } = req.body;

    let admin;
    try {
        // Find admin by email
        admin = await Admin.findOne({ gmail: gmail });
        
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        // Check if admin has a password stored
        if (!admin.password) {
            console.log(`Admin ${admin.gmail} has no password stored in database`);
            return res.status(401).json({ message: "Account setup incomplete. Please contact support." });
        }

        // Compare password with hashed password
        const isPasswordValid = await bcrypt.compare(password, admin.password);
        
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid password" });
        }

        // Login successful - return admin info (without password)
        const adminResponse = {
            _id: admin._id,
            name: admin.name,
            gmail: admin.gmail,
            phoneNumber: admin.phoneNumber,
            userType: 'admin'
        };

        return res.status(200).json({ 
            message: "Login successful", 
            admin: adminResponse 
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};
//Get by id
const getById = async(req,res,next)=>{

    const id = req.params.id;

    let admin;
    try{
        admin = await Admin.findById(id);
        
    }catch(err){
        console.log(err);
    }
    //not available
    if (!admin){
        return res.status(404).send({message:"Admin Not Found"});
    }
    return res.status(200).json({admin});
};

//update ADMIN details
const updateAdmin = async(req,res,next)=>{

    const id = req.params.id;
    const {name,gmail,phoneNumber}= req.body;

    let admins;

    try{
        admins = await Admin.findByIdAndUpdate(id,{name:name,gmail:gmail,phoneNumber:phoneNumber});
        admins = await admins.save();
    }catch(err){
        console.log(err);
    }

    if (!admins){
        return res.status(404).send({message:"Unable to update admins Details"});
    }
    return res.status(200).json({admins});

};
//Delete admins Details
const deleteAdmin = async(req,res,next)=> {

    const id = req.params.id;
   
    let admin;
    try{
        admin=await Admin.findByIdAndDelete(id)
    }catch(err){

        console.log(err);
    }
     if (!admin){
        return res.status(404).send({message:"Unable to delete admins Details"});
    }
    return res.status(200).json({admin});
};

exports.getAllAdmins = getAllAdmins;
exports.addAdmins = addAdmins;
exports.loginAdmin = loginAdmin;
exports.getById = getById;
exports.updateAdmin = updateAdmin;
exports.deleteAdmin=deleteAdmin;