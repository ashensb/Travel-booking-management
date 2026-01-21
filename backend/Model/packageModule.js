const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const packageSchema = new Schema({

    packageType:{
        type:String,
        enum:["Family package","Wildlife & Safari Adventures","Honeymoon & Romantic Tours"],
        required:true,
    },

    packageName:{
        type:String,//dataType
        required:true,//Validate 
    },

    packageId:{
        type:Number,//dataType
        required:true,//Validate
        unique:true
    },
    Description:{
        type:String,//dataType
        required:true,//Validate
    },

    Destination:{
        type:[String],//dataType - now supports array of destinations
        required:true,//Validate
    },

    Duration:{
        type:String,//dataType
        required:true,//Validate
    },

    Price:{
        type:String,//dataType
        required:true,//Validate
    },

    photos:{
        type:[String],//dataType
        required:false,//Optional field
        default: []
    },

    vehicleType:{
        type:String,
        enum:["van","car","tuk tuk","Bus","Safari Jeep"],
        required:true,
    },

    maxVisitors:{
        type:Number,
        required:true,
        min:1
    }
    
    
});

module.exports = mongoose.model(
    "packageModule",//file name
    packageSchema//function name
)