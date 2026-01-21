const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const paymentSchema = new Schema({
    userName: {
    type: String,
    required: true, // name of user making payment
  },
  amount: {
    type: Number,
    required: true, // total payment
  },
  paymentMethod: {
    type: String,
    enum: ["Card", "Bank Transfer", "PayPal"], // only allow these
    required: true,
  },
  bankName: {
    type: String,
    required: function () {
      return this.paymentMethod === "Bank Transfer"; // only required if bank transfer
    },
  },
  accountNo: {
    type: String,
    required: function () {
      return this.paymentMethod === "Bank Transfer"; // only required if bank transfer
    },
  },
  receipt: {
    type: String, // store file path or cloud URL
    required: function () {
      return this.paymentMethod === "Bank Transfer";
    },
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
    required: true,
  },
  userId: {
    type: String,
    required: true,
  },
  mobileNumber: {
    type: String,
    required: true,
  },
  cardNumber: {
    type: String,
    required: function () {
      return this.paymentMethod === "Card";
    },
  },
  expiryDate: {
    type: String,
    required: function () {
      return this.paymentMethod === "Card";
    },
  },
  cvv: {
    type: String,
    required: function () {
      return this.paymentMethod === "Card";
    },
  },
  cardholderName: {
    type: String,
    required: function () {
      return this.paymentMethod === "Card";
    },
  },

},{timestamps:true}
); 


module.exports = mongoose.model(
    "PaymentModel" ,
    paymentSchema
)