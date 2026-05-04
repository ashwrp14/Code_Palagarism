import express, { Request, Response } from 'express';
import cors from 'cors';
import * as dbHelper from './db';
import { detectPlagiarism, type PlagiarismResult } from './plagiarismEngine';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/api/check', (req: Request, res: Response) => {
    // Note: Request type inferred securely.
    const { author, code_text } = req.body;

    if (!author || !code_text) {
        return res.status(400).json({ error: 'Author and code text are required.' });
    }

    dbHelper.getAllSubmissions((err, submissions) => {
        if (err || !submissions) {
            return res.status(500).json({ error: 'Database error fetching submissions' });
        }

        const result: PlagiarismResult = detectPlagiarism(code_text, submissions);

        dbHelper.saveSubmission(author, code_text, (saveErr, savedSubmission) => {
            if (saveErr) {
                return res.status(500).json({ error: 'Database error saving submission' });
            }

            res.json({
                message: 'Check completed successfully.',
                plagiarismScore: result.score,
                matchedWith: result.match,
                isPlagiarized: result.score > 40
            });
        });
    });
});

app.get('/api/submissions', (req: Request, res: Response) => {
    dbHelper.getAllSubmissions((err, submissions) => {
        if (err || !submissions) {
            return res.status(500).json({ error: 'Database error fetching history' });
        }
        res.json(submissions);
    });
});

app.listen(PORT, () => {
    console.log(`TypeScript WebAPI is running at http://localhost:${PORT}`);
});
