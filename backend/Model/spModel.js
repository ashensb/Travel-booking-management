const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const spSchema = new Schema({
    name: {
        type: String,  // datatype
        required: true // validation
    },
    gmail: {
        type: String,  // datatype
        required: true, // validation
        unique: true    // ensure unique emails
    },
    phoneNumber: {
        type: String,  // datatype
        required: true // validation
    },
    serviceType: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    password: {
        type: String,  // datatype
        required: true // validation
    }
    ,
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    approvedAt: {
        type: Date,
        default: null
    }
});

module.exports = mongoose.model(
    "ServiceProvider",     // model name (capitalized, singular form is convention)
    spSchema  // schema reference
);
