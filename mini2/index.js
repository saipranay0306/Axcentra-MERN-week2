const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Note = require('./models/Note');
const verifyToken = require('./middleware/auth');

dotenv.config();
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Connected to Notes DB"))
    .catch(err => console.log(err));

// --- AUTH ROUTES (From Assignment 2) ---
app.post('/api/auth/register', async (req, res) => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);
    const newUser = new User({ username: req.body.username, password: hashedPassword });
    await newUser.save();
    res.json("User registered!");
});

app.post('/api/auth/login', async (req, res) => {
    const user = await User.findOne({ username: req.body.username });
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) 
        return res.status(400).json("Invalid credentials");
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token });
});

// --- PROTECTED NOTE ROUTES (Mini Project CRUD) ---

// Create a Note
app.post('/api/notes', verifyToken, async (req, res) => {
    const newNote = new Note({ ...req.body, userId: req.user.id });
    const savedNote = await newNote.save();
    res.json(savedNote);
});

// Get User's Notes
app.get('/api/notes', verifyToken, async (req, res) => {
    const notes = await Note.find({ userId: req.user.id });
    res.json(notes);
});

// Update Note
app.put('/api/notes/:id', verifyToken, async (req, res) => {
    const updatedNote = await Note.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id },
        { $set: req.body },
        { new: true }
    );
    res.json(updatedNote);
});

// Delete Note
app.delete('/api/notes/:id', verifyToken, async (req, res) => {
    await Note.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json("Note deleted.");
});

app.listen(5000, () => console.log("Server running on port 5000"));