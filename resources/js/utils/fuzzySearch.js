function levenshtein(a, b) {
    if (a === b) {
        return 0;
    }
    const alen = a.length;
    const blen = b.length;
    if (alen === 0) {
        return blen;
    }
    if (blen === 0) {
        return alen;
    }

    let prev = Array.from({ length: blen + 1 }, (_, i) => i);
    let curr = new Array(blen + 1);

    for (let i = 1; i <= alen; i++) {
        curr[0] = i;
        for (let j = 1; j <= blen; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            curr[j] = Math.min(
                prev[j] + 1,
                curr[j - 1] + 1,
                prev[j - 1] + cost,
            );
        }
        [prev, curr] = [curr, prev];
    }

    return prev[blen];
}

function scoreTokenAgainstWord(token, word) {
    if (!token || !word) {
        return 0;
    }
    if (word === token) {
        return 100;
    }
    if (word.startsWith(token)) {
        return 90;
    }
    if (word.includes(token)) {
        return 80;
    }
    if (token.length < 3) {
        return 0;
    }

    const maxDist = token.length >= 6 ? 2 : 1;
    const fullDist = levenshtein(token, word);
    if (fullDist <= maxDist) {
        return 70 - fullDist * 15;
    }

    if (word.length > token.length) {
        const prefix = word.slice(0, token.length);
        const prefixDist = levenshtein(token, prefix);
        if (prefixDist <= 1 && token.length >= 4) {
            return 55;
        }
    }

    return 0;
}

export function scoreFuzzyMatch(query, ...fields) {
    const cleanQuery = String(query || '')
        .trim()
        .toLowerCase();
    if (!cleanQuery) {
        return 1;
    }

    const joined = fields
        .filter(Boolean)
        .map((f) => String(f).toLowerCase())
        .join(' ');

    if (!joined) {
        return 0;
    }

    if (joined.includes(cleanQuery)) {
        return 120;
    }

    const queryTokens = cleanQuery.split(/[\s.,/_-]+/).filter(Boolean);
    const targetWords = joined.split(/[\s.,/_-]+/).filter(Boolean);

    if (queryTokens.length === 0 || targetWords.length === 0) {
        return 0;
    }

    let totalScore = 0;
    for (const token of queryTokens) {
        let bestTokenScore = 0;
        for (const word of targetWords) {
            const s = scoreTokenAgainstWord(token, word);
            if (s > bestTokenScore) {
                bestTokenScore = s;
            }
        }
        if (bestTokenScore === 0) {
            return 0;
        }
        totalScore += bestTokenScore;
    }

    return Math.round(totalScore / queryTokens.length);
}
