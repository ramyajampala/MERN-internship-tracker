require("dotenv").config();
const jwt = require("jsonwebtoken");
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const cors = require("cors");
require("dotenv").config();

const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());


// MongoDB Connection
mongoose.connect(process.env.MONGO_URL)
.then(() => {
  console.log("MongoDB Connected");
})
.catch((err) => {
  console.log(err);
});


// Test Route
app.get("/", (req,res)=>{
  res.send("Server Working");
});


// Signup
app.post("/signup", async (req, res) => {
  try {

    console.log("Request received:", req.body);

    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role
    });

    await user.save();

    res.json({ message: "User registered successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});


// Login
app.post("/login", async (req,res)=>{
  try{

    const {email,password} = req.body;

    const user = await User.findOne({email});

    if(!user){
      return res.status(400).json({message:"Invalid Email"});
    }

    const isPasswordMatched = await bcrypt.compare(password,user.password);

    if(!isPasswordMatched){
      return res.status(400).json({message:"Invalid Password"});
    }

    const token = jwt.sign(
      {id:user._id},
      process.env.JWT_SECRET,
      {expiresIn:"1d"}
    );

    res.json({
      token,
      user
    });

  }catch(err){
    console.log(err);
    res.status(500).json({message:"Server Error"});
  }
});


// Update Internship
app.put("/internship/:id", async (req,res)=>{
  try{

    const {internship,company} = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {internship,company},
      {new:true}
    );

    res.json(updatedUser);

  }catch(err){
    res.status(500).json({message:"Server Error"});
  }
});


// Admin: Get All Users
app.get("/admin/users", async (req,res)=>{
  try{

    const users = await User.find();

    res.json(users);

  }catch(err){
    res.status(500).json({message:"Server Error"});
  }
});


// Admin: Delete User
app.delete("/admin/users/:id", async (req,res)=>{
  try{

    await User.findByIdAndDelete(req.params.id);

    res.json({message:"User Deleted Successfully"});

  }catch(err){
    res.status(500).json({message:"Server Error"});
  }
});


const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("MongoDB Connection Error:", err);
  }
}

startServer();