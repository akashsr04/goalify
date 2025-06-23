const mongoose = require("mongoose");
const verificationSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    username: String,
    password: String,
    otp: String,
    createdAt: { type: Date, default: Date.now, expires: 300 } 
});
module.exports = mongoose.model("Verification", verificationSchema);
