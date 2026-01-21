const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
    name: {
        type: String,  // datatype
        required: true // validation
    },
    gmail: {
        type: String,  // datatype
        required: true, // validation
        unique: true,    // ensure unique emails
        index: true
    },
    phoneNumber: {
        type: String,  // datatype (changed from Number to String)
        required: true // validation
    },
    password: {
        type: String,  // datatype
        required: true // validation
    }
});

module.exports = mongoose.model(
    "User",     // model name (capitalized, singular form is convention)
    userSchema  // schema reference
);
