const nodemailer = require("nodemailer");
const Verification = require("../model/verification");
const {user} = require("../model/user");
require("dotenv").config();
const jwt = require('jsonwebtoken')

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const registerUser = async (req, res) => {
    try {
        console.log('Registering User : ',req.body)
        const { username, email, password } = req.body;
        const exists = await user.findOne({ email });
        if (exists) {
            return res.status(400).json({ message: "User already registered" });
        }

        const otp = generateOTP();
        await Verification.findOneAndDelete({ email }); // Clear any old OTPs

        const verification = new Verification({ email, username, password, otp });
        await verification.save();

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Goalify : Your OTP for Signup",
            text: `Your OTP is: ${otp}`,
        });
        console.log(`Generated OTP for ${email}: ${otp}`);
        res.status(200).json({ message: "OTP sent to email" });
    } catch (err) {
        console.log('Registration error : ',err)
        res.status(500).json({ error: err.message });
    }
};
const verifyUser = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const record = await Verification.findOne({ email });
        if (!record || record.otp !== otp) {
            return res.status(400).json({ message: "Invalid OTP" })
        }

        const newUser = new user({
            username: record.username,
            email: record.email,
            password: record.password,
        })
        await newUser.save()
        await Verification.deleteOne({ email })

        res.status(201).json({ message: "User registered successfully" })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const foundUser = await user.findOne({
            $or: [{ email }, { username: email }]
          });
      if (!foundUser) {
        return res.status(400).json({ message: "User not found" });
      }
  
      if (foundUser.password !== password) {
        return res.status(400).json({ message: "Invalid password" });
      }
      const token = jwt.sign(
        { id: foundUser._id, email: foundUser.email, username: foundUser.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );
      
  
      res.status(200).json({ message: "Login successful", token });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
  

module.exports = {
    registerUser,
    verifyUser,
    loginUser
};

module.exports = { registerUser, verifyUser, loginUser }
