const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'plagiarism.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    // Prevent SQL Injection by using robust DDL and subsequent DML with parameterized queries.
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            author TEXT NOT NULL,
            code_text TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;
    db.run(createTableQuery, (err) => {
        if (err) {
            console.error('Error creating table', err.message);
        } else {
            console.log('Submissions table is ready.');
        }
    });
}

// Function to save a submission safely using DML & parameterized queries
function saveSubmission(author, codeText, callback) {
    const insertQuery = `INSERT INTO submissions (author, code_text) VALUES (?, ?)`;
    db.run(insertQuery, [author, codeText], function (err) {
        if (err) {
            console.error('Error inserting submission', err.message);
            callback(err, null);
        } else {
            callback(null, { id: this.lastID, author, code_text: codeText });
        }
    });
}

// Function to fetch all past submissions securely
function getAllSubmissions(callback) {
    const selectQuery = `SELECT * FROM submissions ORDER BY created_at DESC`;
    db.all(selectQuery, [], (err, rows) => {
        if (err) {
            console.error('Error fetching submissions', err.message);
            callback(err, null);
        } else {
            callback(null, rows);
        }
    });
}

module.exports = {
    db,
    saveSubmission,
    getAllSubmissions
};
