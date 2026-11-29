const express = require('express');
const app = express();
const cors = require('cors')
const cookieParser = require('cookie-parser')
const authRoutes = require("./routes/authRoutes");

// Middleware
app.use(express.json())
app.use(cookieParser())


// Cross-Origin Resource Sharing
app.use(
  cors({
    origin : "http://localhost:5173" ,
    credentials : true
  })
)

// Authentication routes
app.use("/api/auth", authRoutes);


//  Test Routes 
app.get('/',(req,res)=> {
  res.send("Authentication server is running!");
})

module.exports = app;