const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Task = require('./models/Task');

dotenv.config();
const app = express();
app.use(express.json()); // Middleware to parse JSON data

// Connect to MongoDB [cite: 8, 19]
// index.js connection snippet
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Local MongoDB Connected successfully!"))
    .catch(err => {
        console.error("Connection error. Is your local MongoDB service running?");
        console.error(err);
    });

// 1. CREATE: Add a new task 
app.post('/tasks', async (req, res) => {
    try {
        const newTask = new Task(req.body);
        const savedTask = await newTask.save();
        res.status(201).json(savedTask);
    } catch (err) {
        res.status(500).json(err);
    }
});

// 2. READ: Get all tasks
app.get('/tasks', async (req, res) => {
    const tasks = await Task.find();
    res.json(tasks);
});

// 3. UPDATE: Update a task by ID 
app.put('/tasks/:id', async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedTask);
    } catch (err) {
        res.status(500).json(err);
    }
});

// 4. DELETE: Remove a task 
app.delete('/tasks/:id', async (req, res) => {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted successfully" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));