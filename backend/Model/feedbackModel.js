const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
    name:{
        type:String,//dataType
        required:true,//validate
    },
    email:{
        type:String,//dataType
        required:true,//validate
    },
    rating:{
        type:Number,//dataType
        required:true,//validate
        min: 1,
        max: 5
    },
    feedback:{
        type:String,//dataType
        required:true,//validate
    },
    category:{
        type:String,
        required:false,
        enum: ['bug','suggestion','compliment','complaint']
    },
    photo:{
        type:String,//dataType - will store file path
        required:false,//validate
    }

});

module.exports = mongoose.model(
    "userModel",//file name
    userSchema //function name
)