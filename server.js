const express = require('express');
const cors = require('cors');
const path = require('path');
const dbHelper = require('./db');
const { detectPlagiarism } = require('./plagiarismEngine');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/check', (req, res) => {
    const { author, code_text } = req.body;

    if (!author || !code_text) {
        return res.status(400).json({ error: 'Author and code text are required.' });
    }

    dbHelper.getAllSubmissions((err, submissions) => {
        if (err) {
            return res.status(500).json({ error: 'Database error fetching submissions' });
        }

        // Compare against existing submissions
        const result = detectPlagiarism(code_text, submissions);

        // Save current submission
        dbHelper.saveSubmission(author, code_text, (saveErr, savedSubmission) => {
            if (saveErr) {
                return res.status(500).json({ error: 'Database error saving submission' });
            }

            res.json({
                message: 'Check completed successfully.',
                plagiarismScore: result.score,
                matchedWith: result.match ? result.match.author : null,
                isPlagiarized: result.score > 40 // configurable threshold
            });
        });
    });
});

app.get('/api/submissions', (req, res) => {
    dbHelper.getAllSubmissions((err, submissions) => {
        if (err) {
            return res.status(500).json({ error: 'Database error fetching history' });
        }
        res.json(submissions);
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
