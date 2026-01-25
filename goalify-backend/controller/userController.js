const {user} = require("../model/user");
require("dotenv").config();
const jwt = require('jsonwebtoken')




const registerUser = async (req, res) => {
    try {
        console.log('Registering User : ',req.body)
        const { username, email, password } = req.body;
        const exists = await user.findOne({ email });
        if (exists) {
            return res.status(400).json({ message: "User already registered" });
        }
        const newUser = new user({
            username: username,
            email: email,
            password: password,
        })
        await newUser.save()
        return res.status(200).json({message:'User registered successfully'})
        
    } catch (err) {
        console.log('Registration error : ',err)
        res.status(500).json({ error: err.message });
    }
};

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
        { expiresIn: "7d" }
      );
      
  
      res.status(200).json({ message: "Login successful", token });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
  
module.exports = { registerUser, loginUser }
