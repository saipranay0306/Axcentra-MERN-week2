const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Import the User Model
const User = require('./models/User');

dotenv.config();
const app = express();

// Middleware to handle JSON data from Postman
app.use(express.json());

// ---------------------------------------------------------
// DATABASE CONNECTION
// ---------------------------------------------------------
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Connected to MongoDB for Auth API"))
    .catch(err => console.log("Database connection error:", err));

// ---------------------------------------------------------
// ROUTES
// ---------------------------------------------------------

/**
 * 1. USER REGISTRATION [cite: 22]
 * Encrypts password using bcrypt and saves user to MongoDB[cite: 23].
 */
app.post('/api/auth/register', async (req, res) => {
    try {
        // Generate salt and hash the password [cite: 23]
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);

        const newUser = new User({
            username: req.body.username,
            password: hashedPassword
        });

        const savedUser = await newUser.save();
        res.status(201).json({ 
            message: "User registered successfully!", 
            userId: savedUser._id 
        });
    } catch (err) {
        res.status(500).json({ error: "Registration failed. Username might be taken." });
    }
});

/**
 * 2. USER LOGIN [cite: 22]
 * Verifies password and returns a JWT token[cite: 23].
 */
app.post('/api/auth/login', async (req, res) => {
    try {
        // Find user in database
        const user = await User.findOne({ username: req.body.username });
        if (!user) return res.status(404).json("User not found!");

        // Compare the submitted password with the encrypted one [cite: 23]
        const validPassword = await bcrypt.compare(req.body.password, user.password);
        if (!validPassword) return res.status(400).json("Invalid password!");

        // Create and assign a JWT Token [cite: 23]
        const token = jwt.sign(
            { id: user._id }, 
            process.env.JWT_SECRET || "fallback_secret", 
            { expiresIn: "1h" }
        );

        res.status(200).json({ 
            message: "Login successful!", 
            token: token 
        });
    } catch (err) {
        res.status(500).json(err);
    }
});

// ---------------------------------------------------------
// SERVER START
// ---------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Auth Server running on port ${PORT}`));