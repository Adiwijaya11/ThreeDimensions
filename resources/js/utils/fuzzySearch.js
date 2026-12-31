const BILINGUAL_SYNONYM_GROUPS = [
    // Furniture & Household
    ['kursi', 'bangku', 'chair', 'chairs', 'stool', 'seat', 'armchair', 'bench'],
    ['meja', 'table', 'tables', 'desk', 'counter'],
    ['sofa', 'couch', 'lounger'],
    ['lemari', 'rak', 'cabinet', 'wardrobe', 'closet', 'shelf', 'shelves', 'bookshelf', 'rack', 'drawer'],
    ['kasur', 'ranjang', 'tempat', 'bed', 'mattress'],
    ['lampu', 'lamp', 'lamps', 'light', 'lighting', 'chandelier', 'lantern'],
    ['karpet', 'rug', 'carpet'],
    ['cermin', 'kaca', 'mirror', 'glass'],
    ['vas', 'pot', 'vase', 'planter'],
    ['bantal', 'selimut', 'pillow', 'cushion', 'blanket'],
    ['perabot', 'perabotan', 'rumah tangga', 'furniture', 'household', 'object', 'prop', 'props', 'decor', 'decoration'],

    // Architecture & Rooms
    ['rumah', 'hunian', 'vila', 'villa', 'house', 'home', 'residence', 'cottage', 'cabin'],
    ['tropis', 'tropical'],
    ['modern', 'minimalis', 'minimalist', 'contemporary'],
    ['gedung', 'bangunan', 'menara', 'building', 'tower', 'architecture', 'architectural'],
    ['ruangan', 'kamar', 'interior', 'room', 'interior', 'design', 'living', 'bedroom', 'bathroom', 'kitchen', 'dapur', 'kantor', 'office'],
    ['pintu', 'gerbang', 'door', 'gate'],
    ['jendela', 'window'],
    ['tangga', 'stairs', 'staircase', 'ladder'],
    ['atap', 'dinding', 'tembok', 'lantai', 'pagar', 'roof', 'wall', 'floor', 'fence'],

    // Fashion, Clothing & Apparel
    ['baju', 'pakaian', 'busana', 'atasan', 'kaos', 'kemeja', 'tunik', 'shirt', 'tshirt', 'tunic', 'top', 'tops', 'clothing', 'apparel', 'outfit', 'fashion', 'garment', 'wear'],
    ['jaket', 'mantel', 'hoodie', 'sweater', 'jas', 'rompi', 'jacket', 'jackets', 'coat', 'hoodie', 'sweater', 'vest', 'blazer', 'outerwear', 'cropped', 'oversized'],
    ['celana', 'bawahan', 'jeans', 'kargo', 'pants', 'trousers', 'bottoms', 'cargo', 'shorts', 'jeans'],
    ['rok', 'gaun', 'dress', 'skirt', 'gown'],
    ['sepatu', 'boots', 'boot', 'sneaker', 'sneakers', 'sandal', 'alas kaki', 'shoe', 'shoes', 'footwear', 'high', 'technical'],
    ['kulit', 'leather'],
    ['kain', 'tekstil', 'fabric', 'cloth', 'textile'],
    ['tas', 'ransel', 'selempang', 'dompet', 'bag', 'backpack', 'crossbody', 'pouch', 'wallet', 'satchel'],
    ['sabuk', 'ikat pinggang', 'gesper', 'tali', 'belt', 'buckle', 'buckles', 'strap', 'straps', 'utility'],
    ['syal', 'selendang', 'scarf', 'shawl'],
    ['sarung tangan', 'sarung', 'tangan', 'glove', 'gloves', 'pair'],
    ['topi', 'helm', 'hat', 'cap', 'helmet', 'headgear'],
    ['kacamata', 'topeng', 'glasses', 'eyewear', 'mask'],
    ['aksesoris', 'aksesori', 'perhiasan', 'cincin', 'kalung', 'bahu', 'accessories', 'accessory', 'jewelry', 'ring', 'necklace', 'shoulder'],
    ['zirah', 'baju besi', 'armor', 'armored'],
    ['lapis', 'berlapis', 'layered'],

    // Styles & Themes
    ['fantasi', 'fantasy', 'medieval', 'magic', 'rpg'],
    ['petualang', 'petualangan', 'adventurer', 'adventure'],
    ['futuristik', 'masa depan', 'futuristic', 'scifi', 'cyber', 'cyberpunk', 'tech', 'technology'],
    ['taktis', 'militer', 'tactical', 'military'],
    ['santai', 'casual', 'relaxed'],
    ['kuno', 'antik', 'sejarah', 'ancient', 'antique', 'vintage', 'retro', 'classic'],
    ['budaya', 'tradisional', 'culture', 'cultural', 'traditional'],
    ['abstrak', 'abstract', 'geometric'],
    ['patung', 'ukiran', 'sculpture', 'statue', 'bust'],
    ['grafiti', 'mural', 'graffiti', 'street'],

    // Characters & Creatures
    ['karakter', 'tokoh', 'orang', 'manusia', 'pria', 'wanita', 'character', 'human', 'person', 'man', 'woman', 'avatar', 'hero'],
    ['ksatria', 'prajurit', 'knight', 'warrior', 'soldier'],
    ['robot', 'meka', 'mecha', 'mech', 'android', 'cyborg'],
    ['monster', 'makhluk', 'naga', 'monster', 'creature', 'dragon'],
    ['kucing', 'cat', 'kitten', 'feline'],
    ['anjing', 'dog', 'puppy', 'canine'],
    ['hewan', 'binatang', 'burung', 'kuda', 'ikan', 'animal', 'animals', 'bird', 'horse', 'fish', 'pet'],

    // Nature, Garden & Food
    ['taman', 'kebun', 'halaman', 'garden', 'yard', 'park', 'outdoor'],
    ['pohon', 'tanaman', 'tumbuhan', 'bunga', 'daun', 'rumput', 'tree', 'plant', 'flower', 'leaf', 'grass', 'foliage', 'nature'],
    ['kayu', 'wood', 'wooden', 'oak', 'timber'],
    ['batu', 'besi', 'logam', 'emas', 'perak', 'stone', 'rock', 'metal', 'iron', 'steel', 'gold', 'silver'],
    ['buah', 'apel', 'pisang', 'jeruk', 'anggur', 'fruit', 'fruits', 'apple', 'banana', 'orange', 'grape'],
    ['makanan', 'minuman', 'kopi', 'gelas', 'piring', 'botol', 'mangkok', 'food', 'drink', 'coffee', 'cup', 'mug', 'plate', 'bottle', 'bowl'],

    // Vehicles, Weapons & Electronics
    ['mobil', 'kendaraan', 'truk', 'car', 'vehicle', 'truck', 'sedan', 'suv'],
    ['motor', 'sepeda', 'motorcycle', 'bike', 'bicycle', 'scooter'],
    ['pesawat', 'kapal', 'perahu', 'airplane', 'plane', 'aircraft', 'ship', 'boat'],
    ['pedang', 'perisai', 'panah', 'senjata', 'pistol', 'senapan', 'sword', 'blade', 'shield', 'bow', 'weapon', 'gun', 'rifle'],
    ['komputer', 'laptop', 'ponsel', 'hp', 'kamera', 'jam', 'elektronik', 'computer', 'pc', 'laptop', 'phone', 'smartphone', 'camera', 'watch', 'clock', 'electronics'],

    // Colors
    ['hitam', 'black', 'dark', 'obsidian', 'charcoal'],
    ['putih', 'white', 'snow', 'ivory'],
    ['merah', 'red', 'crimson', 'burgundy'],
    ['biru', 'blue', 'navy', 'cobalt', 'cyan'],
    ['hijau', 'green', 'olive', 'emerald', 'sage'],
    ['kuning', 'emas', 'yellow', 'gold', 'golden'],
    ['coklat', 'cokelat', 'brown', 'tan', 'camel', 'espresso'],
    ['abu', 'kelabu', 'gray', 'grey', 'slate', 'silver'],

    // Pricing / Tier
    ['gratis', 'cuma', 'bebas', 'free'],
    ['berbayar', 'bayar', 'premium', 'pro', 'paid'],
];

// Build fast lookup map: single word -> Set of translated/synonym words
const WORD_TO_SYNONYMS = new Map();
const PHRASE_SYNONYMS = [];

for (const group of BILINGUAL_SYNONYM_GROUPS) {
    const normalizedGroup = group.map((term) => term.trim().toLowerCase());
    const singleWords = normalizedGroup.filter((term) => !term.includes(' '));

    for (const term of normalizedGroup) {
        if (term.includes(' ')) {
            PHRASE_SYNONYMS.push({ phrase: term, group: singleWords });
        } else {
            if (!WORD_TO_SYNONYMS.has(term)) {
                WORD_TO_SYNONYMS.set(term, new Set());
            }
            const bucket = WORD_TO_SYNONYMS.get(term);
            for (const syn of singleWords) {
                if (syn !== term) {
                    bucket.add(syn);
                }
            }
        }
    }
}

const KNOWN_SYNONYM_KEYS = Array.from(WORD_TO_SYNONYMS.keys());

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

function getExpandedCandidates(token) {
    const candidates = [{ word: token, weight: 1.0 }];
    const seen = new Set([token]);

    const exactSyns = WORD_TO_SYNONYMS.get(token);
    if (exactSyns) {
        for (const syn of exactSyns) {
            if (!seen.has(syn)) {
                seen.add(syn);
                candidates.push({ word: syn, weight: 0.92 });
            }
        }
    } else if (token.length >= 4) {
        // Fuzzy match against bilingual dictionary keys so typos like "kursu" -> "kursi" -> "chair" also work
        for (const key of KNOWN_SYNONYM_KEYS) {
            if (Math.abs(key.length - token.length) > 1) {
                continue;
            }
            if (levenshtein(token, key) <= 1) {
                if (!seen.has(key)) {
                    seen.add(key);
                    candidates.push({ word: key, weight: 0.85 });
                }
                const fuzzySyns = WORD_TO_SYNONYMS.get(key);
                if (fuzzySyns) {
                    for (const syn of fuzzySyns) {
                        if (!seen.has(syn)) {
                            seen.add(syn);
                            candidates.push({ word: syn, weight: 0.82 });
                        }
                    }
                }
            }
        }
    }

    return candidates;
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

    const targetWords = joined.split(/[\s.,/_-]+/).filter(Boolean);
    if (targetWords.length === 0) {
        return 0;
    }

    // Check multi-word Indonesian/English phrase translations first (e.g. "sarung tangan" -> "gloves", "ikat pinggang" -> "belt")
    let normalizedQuery = cleanQuery;
    const phraseBoostTokens = [];
    for (const entry of PHRASE_SYNONYMS) {
        if (normalizedQuery.includes(entry.phrase)) {
            normalizedQuery = normalizedQuery
                .replace(entry.phrase, ' ')
                .trim();
            phraseBoostTokens.push(entry.group);
        }
    }

    const queryTokens = normalizedQuery.split(/[\s.,/_-]+/).filter(Boolean);
    const totalParts = queryTokens.length + phraseBoostTokens.length;
    if (totalParts === 0) {
        return 0;
    }

    let totalScore = 0;

    for (const groupWords of phraseBoostTokens) {
        let bestPhraseScore = 0;
        for (const candidate of groupWords) {
            for (const word of targetWords) {
                const s = Math.round(
                    scoreTokenAgainstWord(candidate, word) * 0.94,
                );
                if (s > bestPhraseScore) {
                    bestPhraseScore = s;
                }
            }
        }
        if (bestPhraseScore === 0) {
            return 0;
        }
        totalScore += bestPhraseScore;
    }

    for (const token of queryTokens) {
        const candidates = getExpandedCandidates(token);
        let bestTokenScore = 0;
        for (const { word: candidate, weight } of candidates) {
            for (const word of targetWords) {
                const raw = scoreTokenAgainstWord(candidate, word);
                if (raw > 0) {
                    const weighted = Math.round(raw * weight);
                    if (weighted > bestTokenScore) {
                        bestTokenScore = weighted;
                    }
                }
            }
        }
        if (bestTokenScore === 0) {
            return 0;
        }
        totalScore += bestTokenScore;
    }

    return Math.round(totalScore / totalParts);
}
