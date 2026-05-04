import sqlite3 from 'sqlite3';
import path from 'path';

const sqlite = sqlite3.verbose();
const dbPath = path.resolve(__dirname, '..', 'plagiarism.db');

export const db = new sqlite.Database(dbPath, (err: Error | null) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb(): void {
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS submissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            author TEXT NOT NULL,
            code_text TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;
    db.run(createTableQuery, (err: Error | null) => {
        if (err) {
            console.error('Error creating table', err.message);
        } else {
            console.log('Submissions table is strongly typed and ready.');
        }
    });
}

export interface Submission {
    id?: number;
    author: string;
    code_text: string;
    created_at?: string;
}

export function saveSubmission(author: string, codeText: string, callback: (err: Error | null, res: Submission | null) => void): void {
    const insertQuery = `INSERT INTO submissions (author, code_text) VALUES (?, ?)`;
    db.run(insertQuery, [author, codeText], function (this: sqlite3.RunResult, err: Error | null) {
        if (err) {
            console.error('Error inserting submission', err.message);
            callback(err, null);
        } else {
            callback(null, { id: this.lastID, author, code_text: codeText });
        }
    });
}

export function getAllSubmissions(callback: (err: Error | null, rows: Submission[] | null) => void): void {
    const selectQuery = `SELECT * FROM submissions ORDER BY created_at DESC`;
    db.all(selectQuery, [], (err: Error | null, rows: Submission[]) => {
        if (err) {
            console.error('Error fetching submissions', err.message);
            callback(err, null);
        } else {
            callback(null, rows);
        }
    });
}
