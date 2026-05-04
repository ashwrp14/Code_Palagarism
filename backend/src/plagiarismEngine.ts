/**
 * Typed Advanced Code Plagiarism Detection using N-Grams and Jaccard Similarity.
 */

import { Submission } from './db';

function normalizeCode(code: string): string {
    return code
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '') 
        .replace(/\s+/g, '') 
        .toLowerCase();
}

function generateNGrams(text: string, n: number): Set<string> {
    const nGrams = new Set<string>();
    for (let i = 0; i <= text.length - n; i++) {
        nGrams.add(text.substring(i, i + n));
    }
    return nGrams;
}

function calculateJaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
    if (setA.size === 0 && setB.size === 0) return 0;
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const union = new Set([...setA, ...setB]);
    return (intersection.size / union.size) * 100;
}

export interface PlagiarismResult {
    score: number;
    match: string | null;
}

export function detectPlagiarism(newCode: string, allSubmissions: Submission[], n: number = 5): PlagiarismResult {
    const normalizedNewCode = normalizeCode(newCode);
    const newNGrams = generateNGrams(normalizedNewCode, n);

    let highestMatch = {
        score: 0,
        matchedWith: null as Submission | null
    };

    allSubmissions.forEach((submission) => {
        const normalizedPastCode = normalizeCode(submission.code_text);
        const pastNGrams = generateNGrams(normalizedPastCode, n);
        
        const score = calculateJaccardSimilarity(newNGrams, pastNGrams);
        
        if (score > highestMatch.score) {
            highestMatch = {
                score,
                matchedWith: submission
            };
        }
    });

    return {
        score: Math.round(highestMatch.score * 100) / 100,
        match: highestMatch.matchedWith ? highestMatch.matchedWith.author : null
    };
}
