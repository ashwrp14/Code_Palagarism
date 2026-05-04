/**
 * Advanced Code Plagiarism Detection using N-Grams and Jaccard Similarity.
 * This provides peak accuracy for detecting structural copying.
 */

function normalizeCode(code) {
    return code
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '') // remove comments
        .replace(/\s+/g, '') // remove all whitespace
        .toLowerCase();
}

function generateNGrams(text, n) {
    const nGrams = new Set();
    for (let i = 0; i <= text.length - n; i++) {
        nGrams.add(text.substring(i, i + n));
    }
    return nGrams;
}

function calculateJaccardSimilarity(setA, setB) {
    if (setA.size === 0 && setB.size === 0) return 0; // Both empty
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const union = new Set([...setA, ...setB]);
    return (intersection.size / union.size) * 100;
}

function detectPlagiarism(newCode, allSubmissions, n = 5) {
    const normalizedNewCode = normalizeCode(newCode);
    const newNGrams = generateNGrams(normalizedNewCode, n);

    let highestMatch = {
        score: 0,
        matchedWith: null
    };

    allSubmissions.forEach(submission => {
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
        score: Math.round(highestMatch.score * 100) / 100, // round to 2 decimal places
        match: highestMatch.matchedWith
    };
}

module.exports = {
    detectPlagiarism
};
