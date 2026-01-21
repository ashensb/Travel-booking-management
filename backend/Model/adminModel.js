const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const adminSchema = new Schema({
    name: {
        type: String,  // datatype
        required: true // validation
    },
    gmail: {
        type: String,  // datatype
        required: true // validation
    },
    phoneNumber: {
        type: Number,  // datatype
        required: true // validation
    },
    password: {
        type: String,  // datatype
        required: true // validation
    }
});

module.exports = mongoose.model(
    "Admin",     // model name (capitalized, singular form is convention)
    adminSchema  // schema reference
);