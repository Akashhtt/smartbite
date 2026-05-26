const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
// Serve files from the parent directory (smart-bite root) using absolute path
app.use(express.static(path.join(__dirname, '../')));

// Serve index.html for the root route
app.get('/', (req, res) => {
    res.sendFile('index.html', { root: path.join(__dirname, '../') });
});

// Signup
app.post('/api/auth/signup', (req, res) => {
    const { name, email, password, age, gender, bp, diabetes, cholesterol, allergies, diet } = req.body;
    const sql = `INSERT INTO users (name, email, password, age, gender, bp, diabetes, cholesterol, allergies, diet) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [name, email, password, age, gender, bp, diabetes, cholesterol, allergies, diet];

    db.run(sql, params, function (err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Email already exists' });
            }
            return res.status(400).json({ error: err.message });
        }
        res.json({
            message: 'User created successfully',
            user: { id: this.lastID, name, email, age, gender, bp, diabetes, cholesterol, allergies, diet }
        });
    });
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const sql = `SELECT * FROM users WHERE email = ? AND password = ?`;
    db.get(sql, [email, password], (err, row) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (row) {
            // Remove password from response
            const { password, ...user } = row;
            res.json({ message: 'Login successful', user });
        } else {
            res.status(401).json({ error: 'Invalid email or password' });
        }
    });
});

// Get Profile
app.get('/api/user/:email', (req, res) => {
    const sql = `SELECT * FROM users WHERE email = ?`;
    db.get(sql, [req.params.email], (err, row) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (row) {
            const { password, ...user } = row;
            res.json({ user });
        } else {
            res.status(404).json({ error: 'User not found' });
        }
    });
});

// Update Profile
app.put('/api/user/:email', (req, res) => {
    const { age, gender, bp, diabetes, cholesterol, allergies, diet } = req.body;
    const sql = `UPDATE users SET 
                 age = COALESCE(?, age), 
                 gender = COALESCE(?, gender), 
                 bp = COALESCE(?, bp), 
                 diabetes = COALESCE(?, diabetes), 
                 cholesterol = COALESCE(?, cholesterol), 
                 allergies = COALESCE(?, allergies), 
                 diet = COALESCE(?, diet) 
                 WHERE email = ?`;
    const params = [age, gender, bp, diabetes, cholesterol, allergies, diet, req.params.email];

    db.run(sql, params, function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ message: 'Profile updated successfully', changes: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
