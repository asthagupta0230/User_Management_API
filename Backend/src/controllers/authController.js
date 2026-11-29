const User = require('../models/user.model')
const bcrypt = require('bcryptjs')
const jwt = require("jsonwebtoken");

// Signup Controller
const signup = async(req,res) => {

  try {
    const {name , email , password} = req.body;

    // Check  required fields
    if(!name || !email || !password)
    {
      return res.status(400).json({
        message : "All fields are required" ,
      })
    }
  
 
  // Checked password length
  if(password.length < 6)
  {
    return res.status(400).json({
      message : "Password  must be at least  6 characters"
    })
  }

  //  Check existing user
  const existinguser = await User.findOne({
    email : email.toLowerCase().trim(),
  }) ;
   
  if(existinguser) {
    return res.status(409).json({
      message : "Email already registered" ,
    })
  }

  // Hash password
   const hashedPassword =  await bcrypt.hash(password , 10);


  //  Create User
  const user = await User.create({
    name,
    email: email.toLowerCase().trim() ,
    password : hashedPassword ,
  });


  // Send User
  return res.status(201).json({
    message : "User registered successfully" ,
    user : {
      id: user._id ,
      name : user.name,
      email : user.email ,
    } ,
  }) ;
  
  }

  catch(error) {

    if(error.code === 11000)
    {
      return res.status(409).json({
        message : "Email already register" ,
      });
    }
 console.error("Signup error:" , error);

 return res.status(500).json(
   { message : "Server error during signup"}
 )

  }

};

// Login controller
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Store JWT in a cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    // Send response
    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Server error during login",
    });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user,
    });
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};


const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(200).json({
    message: "Logged out successfully",
  });
};
module.exports = { signup, login, getMe, logout };
