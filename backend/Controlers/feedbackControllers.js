const User = require("../Model/feedbackModel");

const getAllUsers = async (req, res, next) => {
    let users;
    try {
        users = await User.find();
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Server error' });
    }
    if (!users) {
        return res.status(200).json({ users: [] });
    }
    return res.status(200).json({ users });
};

// data insert
const addUsers = async (req, res, next) => {

    const {name, email, rating, feedback, category} = req.body;
    const photo = req.file ? req.file.path : null;

    let users;
    try {
        users = new User({ name, email, rating, feedback, category, photo });
        await users.save();
    } catch (err) {
        console.log(err);
        return res.status(400).json({ message: 'Unable to add users' });
    }
    return res.status(201).json({ users });

};
//get by id
const getById = async (req, res,next) =>{
    const id = req.params.id;

    let user;

    try{
        user = await User.findById(id);
    }catch (err) {
        console.log(err);
    }
    // not available users
    if(!user){
        return res.status(404).json({message:"user not found"});
    }
    return res.status(200).json({user});
}


//update user details
const updateUser = async (req, res, next) => {

    const id = req.params.id;
    const {name, email, rating, feedback, category} = req.body;
    const photo = req.file ? req.file.path : undefined;

    let users;
    try {
        const updateData = { name, email, rating, feedback, category };
        if (photo) updateData.photo = photo;
        users = await User.findByIdAndUpdate(id, updateData, { new: true });
    } catch (err) {
        console.log(err);
        return res.status(400).json({ message: 'Unable to update user details' });
    }
    if (!users) {
        return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ users });
};
//delete user 

const deleteUser = async (req, res, next) => {
    const id = req.params.id;

    let user;

    try{
        user= await User.findByIdAndDelete(id)

    }catch (err){
        console.log(err);
    }
    if(!user){
        return res.status(404).json({message:"unable to delete user details"});
    }
    return res.status(200).json({user});


};

exports.getAllUsers = getAllUsers;
exports.addUsers = addUsers;
exports.getById = getById;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
