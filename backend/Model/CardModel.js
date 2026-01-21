const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const cardSchema = new Schema({
    userId: {
        type: String,
        required: true,
    },
    cardholderName: {
        type: String,
        required: true,
    },
    cardNumber: {
        type: String,
        required: true,
    },
    expiryDate: {
        type: String,
        required: true,
    },
    cvv: {
        type: String,
        required: true,
    },
    cardNickname: {
        type: String,
        default: function() {
            return `${this.cardholderName}'s Card`;
        }
    },
    isActive: {
        type: Boolean,
        default: true,
    }
}, { timestamps: true });

module.exports = mongoose.model("Card", cardSchema);
