import { ProductReview } from '../data/reviewsDataset';
import { PipelineOutput, preprocessText } from './nlpPipeline';

export interface ClassificationMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface FeatureWeight {
  term: string;
  weight: number;
}

export interface TrainedLogisticModel {
  weights: Float64Array;
  bias: number;
  metrics: ClassificationMetrics;
  topPositive: FeatureWeight[];
  topNegative: FeatureWeight[];
}

export interface TrainedNaiveBayesModel {
  logPriorPos: number;
  logPriorNeg: number;
  logProbPos: Float64Array;
  logProbNeg: Float64Array;
  metrics: ClassificationMetrics;
}

export interface SentimentBenchmarkResult {
  trainSize: number;
  testSize: number;
  testRatio: number;
  regC: number;
  nbAlpha: number;
  logRegBow: TrainedLogisticModel;
  logRegTfidf: TrainedLogisticModel;
  nbBow: TrainedNaiveBayesModel;
  nbTfidf: TrainedNaiveBayesModel;
}

export interface LivePredictionResult {
  tokens: string[];
  matchedTerms: string[];
  models: {
    id: string;
    label: string;
    featureType: 'BoW' | 'TF-IDF';
    algorithm: 'Logistic Regression' | 'Naive Bayes';
    prediction: 'positive' | 'negative';
    probPositive: number;
  }[];
  tokenContributions: { term: string; weight: number; tfidf: number; contribution: number }[];
}

/** Deterministic PRNG (Mulberry32) so train/test splits are reproducible like sklearn random_state=42 */
function createSeededRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithSeed<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  const rand = createSeededRng(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const ez = Math.exp(-z);
    return 1 / (1 + ez);
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

function computeMetrics(yTrue: number[], yPred: number[]): ClassificationMetrics {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (let i = 0; i < yTrue.length; i++) {
    if (yTrue[i] === 1 && yPred[i] === 1) tp++;
    else if (yTrue[i] === 0 && yPred[i] === 1) fp++;
    else if (yTrue[i] === 0 && yPred[i] === 0) tn++;
    else fn++;
  }
  const total = yTrue.length || 1;
  const accuracy = (tp + tn) / total;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  return { accuracy, precision, recall, f1, tp, fp, tn, fn };
}

function trainLogisticRegression(
  trainRows: Map<number, number>[],
  yTrain: number[],
  testRows: Map<number, number>[],
  yTest: number[],
  vocabSize: number,
  vocabTerms: string[],
  regC: number,
  isTfidf: boolean
): TrainedLogisticModel {
  const weights = new Float64Array(vocabSize);
  let bias = 0;
  const nTrain = trainRows.length || 1;
  // L2 regularization strength lambda = 1 / (C * nTrain)
  const lambda = 1 / (Math.max(0.05, regC) * nTrain);
  const learningRate = isTfidf ? 1.8 : 0.35;
  const epochs = 260;

  const grad = new Float64Array(vocabSize);

  for (let epoch = 0; epoch < epochs; epoch++) {
    grad.fill(0);
    let gradBias = 0;

    for (let i = 0; i < nTrain; i++) {
      let z = bias;
      const row = trainRows[i];
      for (const [col, val] of row.entries()) {
        z += weights[col] * val;
      }
      const p = sigmoid(z);
      const err = p - yTrain[i];
      gradBias += err;
      for (const [col, val] of row.entries()) {
        grad[col] += err * val;
      }
    }

    const invN = 1 / nTrain;
    bias -= learningRate * gradBias * invN;
    for (let j = 0; j < vocabSize; j++) {
      const g = grad[j] * invN + lambda * weights[j];
      weights[j] -= learningRate * g;
    }
  }

  const yPred = testRows.map((row) => {
    let z = bias;
    for (const [col, val] of row.entries()) {
      z += weights[col] * val;
    }
    return sigmoid(z) >= 0.5 ? 1 : 0;
  });

  const metrics = computeMetrics(yTest, yPred);

  const ranked: FeatureWeight[] = vocabTerms.map((term, i) => ({
    term,
    weight: weights[i],
  }));
  ranked.sort((a, b) => b.weight - a.weight);

  return {
    weights,
    bias,
    metrics,
    topPositive: ranked.slice(0, 10),
    topNegative: ranked.slice(-10).reverse(),
  };
}

function trainMultinomialNB(
  trainRows: Map<number, number>[],
  yTrain: number[],
  testRows: Map<number, number>[],
  yTest: number[],
  vocabSize: number,
  alpha: number
): TrainedNaiveBayesModel {
  const sumPos = new Float64Array(vocabSize);
  const sumNeg = new Float64Array(vocabSize);
  let totalPosWeight = 0;
  let totalNegWeight = 0;
  let posDocs = 0;
  let negDocs = 0;

  for (let i = 0; i < trainRows.length; i++) {
    const row = trainRows[i];
    if (yTrain[i] === 1) {
      posDocs++;
      for (const [col, val] of row.entries()) {
        sumPos[col] += val;
        totalPosWeight += val;
      }
    } else {
      negDocs++;
      for (const [col, val] of row.entries()) {
        sumNeg[col] += val;
        totalNegWeight += val;
      }
    }
  }

  const totalDocs = posDocs + negDocs || 1;
  const logPriorPos = Math.log(Math.max(1, posDocs) / totalDocs);
  const logPriorNeg = Math.log(Math.max(1, negDocs) / totalDocs);

  const logProbPos = new Float64Array(vocabSize);
  const logProbNeg = new Float64Array(vocabSize);
  const denomPos = totalPosWeight + alpha * vocabSize;
  const denomNeg = totalNegWeight + alpha * vocabSize;

  for (let j = 0; j < vocabSize; j++) {
    logProbPos[j] = Math.log((sumPos[j] + alpha) / (denomPos || 1));
    logProbNeg[j] = Math.log((sumNeg[j] + alpha) / (denomNeg || 1));
  }

  const yPred = testRows.map((row) => {
    let scorePos = logPriorPos;
    let scoreNeg = logPriorNeg;
    for (const [col, val] of row.entries()) {
      scorePos += val * logProbPos[col];
      scoreNeg += val * logProbNeg[col];
    }
    return scorePos >= scoreNeg ? 1 : 0;
  });

  return {
    logPriorPos,
    logPriorNeg,
    logProbPos,
    logProbNeg,
    metrics: computeMetrics(yTest, yPred),
  };
}

/**
 * Trains & evaluates Logistic Regression and Multinomial Naive Bayes on both
 * Bag of Words and TF-IDF representations using a stratified train/test split.
 */
export function runSentimentBenchmark(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  testRatio = 0.2,
  regC = 2.0,
  nbAlpha = 1.0
): SentimentBenchmarkResult {
  const posIndices: number[] = [];
  const negIndices: number[] = [];

  reviews.forEach((r, idx) => {
    if (r.sentiment === 'positive') posIndices.push(idx);
    else negIndices.push(idx);
  });

  const shuffledPos = shuffleWithSeed(posIndices, 42);
  const shuffledNeg = shuffleWithSeed(negIndices, 137);

  const nPosTest = Math.max(1, Math.round(shuffledPos.length * testRatio));
  const nNegTest = Math.max(1, Math.round(shuffledNeg.length * testRatio));

  const testIndices = [...shuffledPos.slice(0, nPosTest), ...shuffledNeg.slice(0, nNegTest)];
  const trainIndices = [...shuffledPos.slice(nPosTest), ...shuffledNeg.slice(nNegTest)];

  const yTrain = trainIndices.map((i) => (reviews[i].sentiment === 'positive' ? 1 : 0));
  const yTest = testIndices.map((i) => (reviews[i].sentiment === 'positive' ? 1 : 0));

  const bowTrain = trainIndices.map((i) => pipeline.bowRows[i]);
  const bowTest = testIndices.map((i) => pipeline.bowRows[i]);
  const tfidfTrain = trainIndices.map((i) => pipeline.tfidfRows[i]);
  const tfidfTest = testIndices.map((i) => pipeline.tfidfRows[i]);

  const vocabTerms = pipeline.vocab.map((v) => v.term);
  const V = vocabTerms.length;

  const logRegBow = trainLogisticRegression(bowTrain, yTrain, bowTest, yTest, V, vocabTerms, regC, false);
  const logRegTfidf = trainLogisticRegression(tfidfTrain, yTrain, tfidfTest, yTest, V, vocabTerms, regC, true);
  const nbBow = trainMultinomialNB(bowTrain, yTrain, bowTest, yTest, V, nbAlpha);
  const nbTfidf = trainMultinomialNB(tfidfTrain, yTrain, tfidfTest, yTest, V, nbAlpha);

  return {
    trainSize: trainIndices.length,
    testSize: testIndices.length,
    testRatio,
    regC,
    nbAlpha,
    logRegBow,
    logRegTfidf,
    nbBow,
    nbTfidf,
  };
}

/**
 * Predicts sentiment for an arbitrary new review across all 4 trained models,
 * returning calibrated probabilities and per-token Logistic Regression TF-IDF contributions.
 */
export function predictCustomReview(
  text: string,
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): LivePredictionResult {
  const processed = preprocessText(text, pipeline.config);
  const bow = new Map<number, number>();
  const matchedTerms: string[] = [];

  for (const token of processed.tokens) {
    const col = pipeline.vocabMap.get(token);
    if (col !== undefined) {
      bow.set(col, (bow.get(col) ?? 0) + 1);
      if (!matchedTerms.includes(token)) matchedTerms.push(token);
    }
  }

  let normSq = 0;
  const rawTfidf = new Map<number, number>();
  for (const [col, tf] of bow.entries()) {
    const val = tf * pipeline.vocab[col].idf;
    rawTfidf.set(col, val);
    normSq += val * val;
  }
  const norm = normSq > 0 ? Math.sqrt(normSq) : 1;
  const tfidf = new Map<number, number>();
  for (const [col, val] of rawTfidf.entries()) {
    tfidf.set(col, val / norm);
  }

  const evalLR = (model: TrainedLogisticModel, row: Map<number, number>) => {
    let z = model.bias;
    for (const [col, val] of row.entries()) {
      z += model.weights[col] * val;
    }
    const prob = sigmoid(z);
    return {
      probPositive: prob,
      prediction: prob >= 0.5 ? ('positive' as const) : ('negative' as const),
    };
  };

  const evalNB = (model: TrainedNaiveBayesModel, row: Map<number, number>) => {
    let sPos = model.logPriorPos;
    let sNeg = model.logPriorNeg;
    for (const [col, val] of row.entries()) {
      sPos += val * model.logProbPos[col];
      sNeg += val * model.logProbNeg[col];
    }
    const maxLog = Math.max(sPos, sNeg);
    const ePos = Math.exp(sPos - maxLog);
    const eNeg = Math.exp(sNeg - maxLog);
    const prob = ePos / (ePos + eNeg);
    return {
      probPositive: prob,
      prediction: prob >= 0.5 ? ('positive' as const) : ('negative' as const),
    };
  };

  const lrBowRes = evalLR(benchmark.logRegBow, bow);
  const lrTfidfRes = evalLR(benchmark.logRegTfidf, tfidf);
  const nbBowRes = evalNB(benchmark.nbBow, bow);
  const nbTfidfRes = evalNB(benchmark.nbTfidf, tfidf);

  const tokenContributions = Array.from(tfidf.entries())
    .map(([col, tfidfVal]) => {
      const weight = benchmark.logRegTfidf.weights[col];
      return {
        term: pipeline.vocab[col].term,
        weight,
        tfidf: tfidfVal,
        contribution: weight * tfidfVal,
      };
    })
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return {
    tokens: processed.tokens,
    matchedTerms,
    models: [
      {
        id: 'lr-bow',
        label: 'Logistic Regression + BoW',
        featureType: 'BoW',
        algorithm: 'Logistic Regression',
        ...lrBowRes,
      },
      {
        id: 'lr-tfidf',
        label: 'Logistic Regression + TF-IDF',
        featureType: 'TF-IDF',
        algorithm: 'Logistic Regression',
        ...lrTfidfRes,
      },
      {
        id: 'nb-bow',
        label: 'Multinomial NB + BoW',
        featureType: 'BoW',
        algorithm: 'Naive Bayes',
        ...nbBowRes,
      },
      {
        id: 'nb-tfidf',
        label: 'Multinomial NB + TF-IDF',
        featureType: 'TF-IDF',
        algorithm: 'Naive Bayes',
        ...nbTfidfRes,
      },
    ],
    tokenContributions,
  };
}
