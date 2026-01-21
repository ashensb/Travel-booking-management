const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingSchema = new Schema({
    name:{
        type:String,    //data type
        required:true, //validate
    },
     email:{
        type:String,    //data type 
        required:true, //validate
    },
     date:{
        type:Date,    //data type
        required:true, //validate
    },
     phone:{
        type:String,    //data type
        required:true, //validate
    },
     visitors:{
        type:Number,    //data type
        required:true, //validate
    },
     vehicle:{
        type:String,    //data type
        required:true, //validate
    },
     request:{
          type:String,    //data type
          required:false, //make optional so frontend can omit or send empty
          default: "",
    },
     packageName:{
         type:String,
         required:false,
         default: "",
     },
     packagePrice:{
         type:Number,
         required:false,
         default: 0,
     },
     packageId:{
         type:String,
         required:false,
         default: "",
     },

}); 

module.exports = mongoose.model(
    "bookingModel", // file name
     bookingSchema  // function name
);