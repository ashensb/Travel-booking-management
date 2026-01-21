const User = require("../model/userModel");
const bcrypt = require("bcryptjs");
//DATA Display
const getAllUsers = async (req, res, next) => {
    let users;
    try {
        // Get all users
        users = await User.find();
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error" });
    }

    // If no users found
    if (!users || users.length === 0) {
        return res.status(404).json({ message: "No users found" });
    }

    // Return all users
    return res.status(200).json({ users });
};
//data insert
const addUsers = async (req,res,next)=>{

    console.log("Received signup request:", req.body);
    const {name,gmail,phoneNumber,password}= req.body;

    // Validate required fields
    if (!name || !gmail || !phoneNumber || !password) {
        return res.status(400).json({
            message: "All fields are required", 
            missing: {
                name: !name,
                gmail: !gmail,
                phoneNumber: !phoneNumber,
                password: !password
            }
        });
    }

    let users; 
    try{
        // Hash the password before saving
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        users = new User({name,gmail,phoneNumber,password:hashedPassword});
        await users.save();
        console.log("User created successfully:", users._id);
    }catch(err) {
        console.error("Error creating user:", err);
        return res.status(500).json({message:"Server error", error: err.message});
    }
    //not insert users
    if (!users){
        return res.status(404).send({message:"Unable to add users"});
    }
    
    // Return user info for auto-login (without password)
    const userResponse = {
        _id: users._id,
        name: users.name,
        gmail: users.gmail,
        phoneNumber: users.phoneNumber,
        userType: 'customer'
    };
    
    return res.status(200).json({
        message: "User created successfully",
        user: userResponse,
        autoLogin: true
    });
};

//login user
const loginUser = async (req, res, next) => {
    const { gmail, password } = req.body;

    let user;
    try {
        // Find user by email
        user = await User.findOne({ gmail: gmail });
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user has a password stored
        if (!user.password) {
            console.log(`User ${user.gmail} has no password stored in database`);
            return res.status(401).json({ message: "Account setup incomplete. Please contact support." });
        }

        // Compare password with hashed password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid password" });
        }

        // Login successful - return user info (without password)
        const userResponse = {
            _id: user._id,
            name: user.name,
            gmail: user.gmail,
            phoneNumber: user.phoneNumber,
            userType: 'customer'
        };

        return res.status(200).json({ 
            message: "Login successful", 
            user: userResponse 
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Server error", error: err.message });
    }
};
//Get by id
const getById = async(req,res,next)=>{

    const id = req.params.id;

    let user;
    try{
        user = await User.findById(id);
        
    }catch(err){
        console.log(err);
    }
    //not available
    if (!user){
        return res.status(404).send({message:"User Not Found"});
    }
    return res.status(200).json({user});
};

//update user details
const updateUser = async(req,res,next)=>{

    const id = req.params.id;
    const {name,gmail,phoneNumber}= req.body;

    let users;

    try{
        users = await User.findByIdAndUpdate(id,{name:name,gmail:gmail,phoneNumber:phoneNumber});
        users = await users.save();
    }catch(err){
        console.log(err);
    }

    if (!users){
        return res.status(404).send({message:"Unable to update User Details"});
    }
    return res.status(200).json({users});

};
//Delete User Details
const deleteUser = async(req,res,next)=> {

    const id = req.params.id;
   
    let user;
    try{
        user=await User.findByIdAndDelete(id)
    }catch(err){

        console.log(err);
    }
     if (!user){
        return res.status(404).send({message:"Unable to delete User Details"});
    }
    return res.status(200).json({user});
};

exports.getAllUsers = getAllUsers;
exports.addUsers = addUsers;
exports.loginUser = loginUser;
exports.getById = getById;
exports.updateUser = updateUser;
exports.deleteUser=deleteUser;