import { ProductReview } from '../data/reviewsDataset';

export interface PipelineConfig {
  lowercase: boolean;
  removePunctuation: boolean;
  removeStopwords: boolean;
  lemmatize: boolean;
  minDf: number;
  maxFeatures: number | null;
}

export const DEFAULT_PIPELINE_CONFIG: PipelineConfig = {
  lowercase: true,
  removePunctuation: true,
  removeStopwords: true,
  lemmatize: true,
  minDf: 1,
  maxFeatures: null,
};

export const ENGLISH_STOPWORDS = new Set([
  'a', 'about', 'after', 'all', 'also', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'been', 'before', 'being', 'between', 'both', 'but', 'by', 'can', 'could',
  'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'even', 'ever', 'every',
  'few', 'for', 'from', 'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here',
  'hers', 'herself', 'him', 'himself', 'his', 'how', 'i', 'if', 'in', 'into', 'is',
  'it', 'its', 'itself', 'just', 'many', 'may', 'me', 'might', 'more', 'most', 'much',
  'must', 'my', 'myself', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our',
  'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'so', 'some',
  'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then',
  'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until',
  'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who',
  'whom', 'why', 'will', 'with', 'within', 'would', 'you', 'your', 'yours', 'yourself',
]);

const IRREGULAR_LEMMAS: Record<string, string> = {
  batteries: 'battery',
  headphones: 'headphone',
  earbuds: 'earbud',
  earphones: 'earphone',
  speakers: 'speaker',
  keyboards: 'keyboard',
  keycaps: 'keycap',
  cushions: 'cushion',
  drivers: 'driver',
  vocals: 'vocal',
  meetings: 'meeting',
  flights: 'flight',
  trains: 'train',
  devices: 'device',
  buttons: 'button',
  switches: 'switch',
  clicks: 'click',
  clicking: 'click',
  clicked: 'click',
  calls: 'call',
  calling: 'call',
  called: 'call',
  charging: 'charge',
  charged: 'charge',
  charges: 'charge',
  connected: 'connect',
  connecting: 'connect',
  connects: 'connect',
  disconnected: 'disconnect',
  disconnecting: 'disconnect',
  disconnects: 'disconnect',
  stopped: 'stop',
  stopping: 'stop',
  stops: 'stop',
  working: 'work',
  worked: 'work',
  works: 'work',
  broken: 'break',
  broke: 'break',
  breaks: 'break',
  breaking: 'break',
  cracked: 'crack',
  cracking: 'crack',
  cracks: 'crack',
  scratched: 'scratch',
  scratches: 'scratch',
  draining: 'drain',
  drained: 'drain',
  drains: 'drain',
  lasting: 'last',
  lasted: 'last',
  lasts: 'last',
  sounding: 'sound',
  sounded: 'sound',
  sounds: 'sound',
  feeling: 'feel',
  feels: 'feel',
  felt: 'feel',
  disappointed: 'disappoint',
  disappointing: 'disappoint',
  frustrating: 'frustrate',
  frustrated: 'frustrate',
  annoying: 'annoy',
  annoyed: 'annoy',
  crashes: 'crash',
  crashing: 'crash',
  crashed: 'crash',
  drops: 'drop',
  dropping: 'drop',
  dropped: 'drop',
  dropouts: 'dropout',
  stutters: 'stutter',
  stuttering: 'stutter',
  peeling: 'peel',
  peels: 'peel',
  slipping: 'slip',
  slips: 'slip',
  slipped: 'slip',
  wearing: 'wear',
  listening: 'listen',
  watching: 'watch',
  typing: 'type',
  walking: 'walk',
  running: 'run',
  jogging: 'jog',
  cycling: 'cycle',
  commuting: 'commute',
  commutes: 'commute',
  pairing: 'pair',
  paired: 'pair',
  pairs: 'pair',
  switching: 'switch',
  cancelling: 'cancel',
  canceling: 'cancel',
  cancellation: 'cancellation',
  hours: 'hour',
  minutes: 'minute',
  weeks: 'week',
  months: 'month',
  days: 'day',
  years: 'year',
  ears: 'ear',
  cups: 'cup',
  tips: 'tip',
  keys: 'key',
  hands: 'hand',
  pockets: 'pocket',
  videos: 'video',
  movies: 'movie',
  tracks: 'track',
  podcasts: 'podcast',
  offices: 'office',
  streets: 'street',
  laptops: 'laptop',
  phones: 'phone',
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
  dying: 'die',
  died: 'die',
  dies: 'die',
  snapped: 'snap',
  rattles: 'rattle',
  creaks: 'creak',
  hurts: 'hurt',
  lags: 'lag',
  lagging: 'lag',
  cuts: 'cut',
  cutting: 'cut',
  fails: 'fail',
  failed: 'fail',
  failing: 'fail',
  refuses: 'refuse',
  refused: 'refuse',
  returned: 'return',
  returning: 'return',
  returns: 'return',
  delivered: 'deliver',
  received: 'receive',
  purchased: 'purchase',
  recommended: 'recommend',
  using: 'use',
  used: 'use',
  uses: 'use',
  making: 'make',
  makes: 'make',
  made: 'make',
  taking: 'take',
  takes: 'take',
  took: 'take',
  putting: 'put',
  getting: 'get',
  gets: 'get',
  kept: 'keep',
  keeps: 'keep',
  keeping: 'keep',
  looks: 'look',
  looking: 'look',
  turned: 'turn',
  turning: 'turn',
  turns: 'turn',
  started: 'start',
  starting: 'start',
  starts: 'start',
  stays: 'stay',
  staying: 'stay',
  blocks: 'block',
  blocking: 'block',
  produces: 'produce',
  producing: 'produce',
  delivers: 'deliver',
  includes: 'include',
  supports: 'support',
  improves: 'improve',
  improved: 'improve',
  causes: 'cause',
  caused: 'cause',
  causing: 'cause',
};

const KEEP_ENDING_S = new Set([
  'bass', 'glass', 'wireless', 'effortless', 'painless', 'flawless', 'seamless',
  'useless', 'class', 'brass', 'hiss', 'gloss', 'press', 'stress', 'focus',
  'status', 'bus', 'plus', 'macos', 'windows', 'always', 'sometimes', 'across',
]);

export function lemmatizeToken(token: string): string {
  const lower = token.toLowerCase();
  if (IRREGULAR_LEMMAS[lower]) return IRREGULAR_LEMMAS[lower];
  if (lower.length <= 3 || KEEP_ENDING_S.has(lower)) return lower;

  if (lower.endsWith('ies') && lower.length > 4) {
    return lower.slice(0, -3) + 'y';
  }
  if (lower.endsWith('sses') || lower.endsWith('shes') || lower.endsWith('ches') || lower.endsWith('xes')) {
    return lower.slice(0, -2);
  }
  if (lower.endsWith('s') && !lower.endsWith('ss') && !lower.endsWith('us') && !lower.endsWith('is')) {
    return lower.slice(0, -1);
  }
  if (lower.endsWith('ed') && lower.length > 5 && !lower.endsWith('eed')) {
    const stem = lower.slice(0, -2);
    if (stem.endsWith('i')) return stem.slice(0, -1) + 'y';
    return stem;
  }
  if (lower.endsWith('ing') && lower.length > 6) {
    const stem = lower.slice(0, -3);
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      return stem.slice(0, -1);
    }
    return stem;
  }
  return lower;
}

export interface PreprocessedDoc {
  review_id: string;
  rawText: string;
  lowercased: string;
  noPunctuation: string;
  rawTokens: string[];
  afterStopwords: string[];
  tokens: string[];
}

export function preprocessText(text: string, config: PipelineConfig): PreprocessedDoc {
  const lowercased = config.lowercase ? text.toLowerCase() : text;
  const noPunctuation = config.removePunctuation
    ? lowercased.replace(/[^a-zA-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()
    : lowercased.replace(/\s+/g, ' ').trim();

  const rawTokens = noPunctuation
    ? noPunctuation
        .split(/\s+/)
        .filter((t) => (config.removePunctuation ? t.length >= 2 && !/^\d+$/.test(t) : t.length > 0))
    : [];

  const afterStopwords = config.removeStopwords
    ? rawTokens.filter((t) => !ENGLISH_STOPWORDS.has(t.toLowerCase()))
    : [...rawTokens];

  const tokens = config.lemmatize ? afterStopwords.map((t) => lemmatizeToken(t)) : [...afterStopwords];

  return {
    review_id: '',
    rawText: text,
    lowercased,
    noPunctuation,
    rawTokens,
    afterStopwords,
    tokens,
  };
}

export interface VocabEntry {
  index: number;
  term: string;
  totalCount: number;
  docFreq: number;
  docFreqRatio: number;
  idf: number;
  meanTfidf: number;
  maxTfidf: number;
  posCount: number;
  negCount: number;
}

export interface SparsityStats {
  rows: number;
  cols: number;
  totalCells: number;
  nonZeroCount: number;
  zeroCount: number;
  sparsityPct: number;
  densityPct: number;
  denseBytesFloat64: number;
  csrBytes: number;
  memoryReductionRatio: number;
}

export interface PipelineOutput {
  config: PipelineConfig;
  docs: PreprocessedDoc[];
  totalRawTokens: number;
  totalProcessedTokens: number;
  tokenReductionPct: number;
  avgTokensPerDoc: number;
  lexicalDiversity: number;
  vocab: VocabEntry[];
  vocabMap: Map<string, number>;
  topByFrequency: VocabEntry[];
  topByMeanTfidf: VocabEntry[];
  topByIdf: VocabEntry[];
  /** Sparse row maps (colIndex -> value) for OHE, BoW, TF-IDF */
  oheRows: Map<number, number>[];
  bowRows: Map<number, number>[];
  tfidfRows: Map<number, number>[];
  sparsity: SparsityStats;
}

/**
 * Runs the complete NLP Feature Engineering pipeline mirroring scikit-learn's
 * CountVectorizer & TfidfVectorizer(smooth_idf=True, norm='l2').
 */
export function runFeaturePipeline(
  reviews: ProductReview[],
  config: PipelineConfig
): PipelineOutput {
  const N = reviews.length;

  let totalRawTokens = 0;
  let totalProcessedTokens = 0;

  const docs: PreprocessedDoc[] = reviews.map((rev) => {
    const processed = preprocessText(rev.review_text, config);
    processed.review_id = rev.review_id;
    totalRawTokens += processed.rawTokens.length;
    totalProcessedTokens += processed.tokens.length;
    return processed;
  });

  // Compute raw term frequencies, document frequencies, and sentiment counts
  const termTotalCount = new Map<string, number>();
  const termDocFreq = new Map<string, number>();
  const termPosCount = new Map<string, number>();
  const termNegCount = new Map<string, number>();

  docs.forEach((doc, idx) => {
    const sentiment = reviews[idx].sentiment;
    const seenInDoc = new Set<string>();
    for (const token of doc.tokens) {
      termTotalCount.set(token, (termTotalCount.get(token) ?? 0) + 1);
      if (sentiment === 'positive') {
        termPosCount.set(token, (termPosCount.get(token) ?? 0) + 1);
      } else {
        termNegCount.set(token, (termNegCount.get(token) ?? 0) + 1);
      }
      if (!seenInDoc.has(token)) {
        seenInDoc.add(token);
        termDocFreq.set(token, (termDocFreq.get(token) ?? 0) + 1);
      }
    }
  });

  // Filter by minDf
  let candidateTerms = Array.from(termTotalCount.keys()).filter(
    (term) => (termDocFreq.get(term) ?? 0) >= config.minDf
  );

  // Optional maxFeatures cap (keeps top frequent terms like sklearn)
  if (config.maxFeatures && config.maxFeatures > 0 && candidateTerms.length > config.maxFeatures) {
    candidateTerms.sort((a, b) => {
      const diff = (termTotalCount.get(b) ?? 0) - (termTotalCount.get(a) ?? 0);
      return diff !== 0 ? diff : a.localeCompare(b);
    });
    candidateTerms = candidateTerms.slice(0, config.maxFeatures);
  }

  // Sort alphabetically to match sklearn CountVectorizer / TfidfVectorizer vocabulary_
  candidateTerms.sort((a, b) => a.localeCompare(b));

  const vocabMap = new Map<string, number>();
  const idfArray: number[] = [];

  const vocab: VocabEntry[] = candidateTerms.map((term, index) => {
    vocabMap.set(term, index);
    const df = termDocFreq.get(term) ?? 0;
    // sklearn smooth_idf=True: idf(t) = ln((1 + N) / (1 + df(t))) + 1
    const idf = Math.log((1 + N) / (1 + df)) + 1;
    idfArray.push(idf);
    return {
      index,
      term,
      totalCount: termTotalCount.get(term) ?? 0,
      docFreq: df,
      docFreqRatio: N > 0 ? df / N : 0,
      idf,
      meanTfidf: 0,
      maxTfidf: 0,
      posCount: termPosCount.get(term) ?? 0,
      negCount: termNegCount.get(term) ?? 0,
    };
  });

  const V = vocab.length;
  const oheRows: Map<number, number>[] = [];
  const bowRows: Map<number, number>[] = [];
  const tfidfRows: Map<number, number>[] = [];

  const tfidfSumPerTerm = new Float64Array(V);
  const tfidfMaxPerTerm = new Float64Array(V);
  let nonZeroCount = 0;

  for (let d = 0; d < N; d++) {
    const ohe = new Map<number, number>();
    const bow = new Map<number, number>();
    for (const token of docs[d].tokens) {
      const idx = vocabMap.get(token);
      if (idx !== undefined) {
        ohe.set(idx, 1);
        bow.set(idx, (bow.get(idx) ?? 0) + 1);
      }
    }

    // Raw TF-IDF and L2 norm
    let normSq = 0;
    const rawTfidf = new Map<number, number>();
    for (const [colIdx, tf] of bow.entries()) {
      const val = tf * idfArray[colIdx];
      rawTfidf.set(colIdx, val);
      normSq += val * val;
    }

    const norm = normSq > 0 ? Math.sqrt(normSq) : 1;
    const tfidf = new Map<number, number>();
    for (const [colIdx, rawVal] of rawTfidf.entries()) {
      const normalized = rawVal / norm;
      tfidf.set(colIdx, normalized);
      tfidfSumPerTerm[colIdx] += normalized;
      if (normalized > tfidfMaxPerTerm[colIdx]) {
        tfidfMaxPerTerm[colIdx] = normalized;
      }
    }

    nonZeroCount += bow.size;
    oheRows.push(ohe);
    bowRows.push(bow);
    tfidfRows.push(tfidf);
  }

  for (let j = 0; j < V; j++) {
    vocab[j].meanTfidf = N > 0 ? tfidfSumPerTerm[j] / N : 0;
    vocab[j].maxTfidf = tfidfMaxPerTerm[j];
  }

  const topByFrequency = [...vocab].sort((a, b) => b.totalCount - a.totalCount || a.term.localeCompare(b.term));
  const topByMeanTfidf = [...vocab].sort((a, b) => b.meanTfidf - a.meanTfidf);
  const topByIdf = [...vocab].sort((a, b) => b.idf - a.idf || b.totalCount - a.totalCount);

  const totalCells = N * V;
  const zeroCount = Math.max(0, totalCells - nonZeroCount);
  const sparsityPct = totalCells > 0 ? (zeroCount / totalCells) * 100 : 0;
  const densityPct = totalCells > 0 ? (nonZeroCount / totalCells) * 100 : 0;

  // Dense float64 = N * V * 8 bytes; CSR = nnz * 8 (data) + nnz * 4 (indices) + (N + 1) * 4 (indptr)
  const denseBytesFloat64 = totalCells * 8;
  const csrBytes = nonZeroCount * 8 + nonZeroCount * 4 + (N + 1) * 4;
  const memoryReductionRatio = csrBytes > 0 ? denseBytesFloat64 / csrBytes : 1;

  const tokenReductionPct =
    totalRawTokens > 0 ? ((totalRawTokens - totalProcessedTokens) / totalRawTokens) * 100 : 0;

  return {
    config,
    docs,
    totalRawTokens,
    totalProcessedTokens,
    tokenReductionPct,
    avgTokensPerDoc: N > 0 ? totalProcessedTokens / N : 0,
    lexicalDiversity: totalProcessedTokens > 0 ? V / totalProcessedTokens : 0,
    vocab,
    vocabMap,
    topByFrequency,
    topByMeanTfidf,
    topByIdf,
    oheRows,
    bowRows,
    tfidfRows,
    sparsity: {
      rows: N,
      cols: V,
      totalCells,
      nonZeroCount,
      zeroCount,
      sparsityPct,
      densityPct,
      denseBytesFloat64,
      csrBytes,
      memoryReductionRatio,
    },
  };
}

/**
 * Computes BoW cosine similarity and TF-IDF cosine similarity between two arbitrary
 * sentences using the current pipeline preprocessing config (used for Task 6 semantic demo).
 */
export function compareSentencePair(
  sentenceA: string,
  sentenceB: string,
  config: PipelineConfig,
  pipeline: PipelineOutput
): {
  tokensA: string[];
  tokensB: string[];
  sharedTokens: string[];
  bowCosine: number;
  tfidfCosine: number;
} {
  const tokensA = preprocessText(sentenceA, config).tokens;
  const tokensB = preprocessText(sentenceB, config).tokens;

  const countA = new Map<string, number>();
  const countB = new Map<string, number>();
  for (const t of tokensA) countA.set(t, (countA.get(t) ?? 0) + 1);
  for (const t of tokensB) countB.set(t, (countB.get(t) ?? 0) + 1);

  const sharedTokens = Array.from(countA.keys()).filter((t) => countB.has(t));

  // BoW cosine
  let dotBow = 0;
  let normABow = 0;
  let normBBow = 0;
  for (const [t, c] of countA.entries()) {
    normABow += c * c;
    const cb = countB.get(t) ?? 0;
    dotBow += c * cb;
  }
  for (const c of countB.values()) normBBow += c * c;
  const bowCosine = normABow > 0 && normBBow > 0 ? dotBow / (Math.sqrt(normABow) * Math.sqrt(normBBow)) : 0;

  // TF-IDF cosine (using corpus IDF, falling back to smooth unseen IDF)
  const fallbackIdf = Math.log((1 + pipeline.docs.length) / 1) + 1;
  const getIdf = (term: string) => {
    const idx = pipeline.vocabMap.get(term);
    return idx !== undefined ? pipeline.vocab[idx].idf : fallbackIdf;
  };

  let dotTfidf = 0;
  let normATfidf = 0;
  let normBTfidf = 0;
  for (const [t, c] of countA.entries()) {
    const wa = c * getIdf(t);
    normATfidf += wa * wa;
    const cb = countB.get(t) ?? 0;
    if (cb > 0) {
      const wb = cb * getIdf(t);
      dotTfidf += wa * wb;
    }
  }
  for (const [t, c] of countB.entries()) {
    const wb = c * getIdf(t);
    normBTfidf += wb * wb;
  }
  const tfidfCosine =
    normATfidf > 0 && normBTfidf > 0 ? dotTfidf / (Math.sqrt(normATfidf) * Math.sqrt(normBTfidf)) : 0;

  return { tokensA, tokensB, sharedTokens, bowCosine, tfidfCosine };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes.toFixed(0)} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(2)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  if (bytes < 1024 ** 4) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  return `${(bytes / 1024 ** 4).toFixed(2)} TB`;
}
