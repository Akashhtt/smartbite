const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            password TEXT,
            age TEXT,
            gender TEXT,
            bp TEXT,
            diabetes TEXT,
            cholesterol TEXT,
            allergies TEXT,
            diet TEXT
        )`, (err) => {
            if (err) {
                console.error('Error creating users table', err);
            }
        });
    }
});

module.exports = db;
