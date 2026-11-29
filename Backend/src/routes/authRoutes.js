const express = require('express')
const router = express.Router();

const { signup, login, getMe, logout } = require("../controllers/authController");

const protectRoute = require("../middleware/authMiddleware");

router.post('/signup' ,signup);
router.post('/login' , login);
// Protected route
router.get("/me", protectRoute, getMe);
router.post("/logout", protectRoute, logout);

module.exports = router;