import React, { useEffect, useMemo, useRef, useState } from 'react';
import { compareSentencePair, formatBytes, PipelineOutput } from '../engine/nlpPipeline';

interface SparsityAnalysisViewProps {
  pipeline: PipelineOutput;
}

const SEMANTIC_PRESETS = [
  {
    label: 'Synonyms (0% overlap)',
    a: 'great sound quality and super comfortable fit',
    b: 'excellent audio performance with plush ergonomic wear',
    note: 'Identical positive sentiment and meaning, yet zero shared surface tokens.',
  },
  {
    label: 'Negation Trap',
    a: 'not good sound quality at all',
    b: 'good sound quality',
    note: 'Opposite sentiments share the exact same key words because BoW ignores syntax.',
  },
  {
    label: 'Word Order Swap',
    a: 'battery lasts longer than competitors',
    b: 'competitors last longer than battery',
    note: 'Reversed claims produce near-identical unigram vectors.',
  },
];

export const SparsityAnalysisView: React.FC<SparsityAnalysisViewProps> = ({ pipeline }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scaleDocsExp, setScaleDocsExp] = useState(6); // 10^6 = 1,000,000 docs
  const [scaleVocab, setScaleVocab] = useState(100000);

  const [sentenceA, setSentenceA] = useState(SEMANTIC_PRESETS[0].a);
  const [sentenceB, setSentenceB] = useState(SEMANTIC_PRESETS[0].b);

  const sp = pipeline.sparsity;

  // Draw live crisp Spy Plot on HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 760;
    const height = 220;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle coordinate grid
    ctx.strokeStyle = '#F1F5F9';
    ctx.lineWidth = 1;
    for (let gx = 1; gx < 8; gx++) {
      const x = (width / 8) * gx;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let gy = 1; gy < 4; gy++) {
      const y = (height / 4) * gy;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const rows = Math.max(1, sp.rows);
    const cols = Math.max(1, sp.cols);
    const cellW = Math.max(1.5, width / cols);
    const cellH = Math.max(1.6, height / rows);

    ctx.fillStyle = '#1D4ED8';
    pipeline.tfidfRows.forEach((rowMap, docIdx) => {
      const y = (docIdx / rows) * height;
      for (const colIdx of rowMap.keys()) {
        const x = (colIdx / cols) * width;
        ctx.fillRect(x, y, Math.min(2.6, cellW), Math.min(2.6, cellH));
      }
    });
  }, [pipeline, sp.rows, sp.cols]);

  // Enterprise scale projection
  const scaleProjection = useMemo(() => {
    const nDocs = Math.pow(10, scaleDocsExp);
    const avgNnzPerDoc = Math.max(1, Math.round(pipeline.avgTokensPerDoc));
    const totalCells = nDocs * scaleVocab;
    const totalNnz = nDocs * avgNnzPerDoc;
    const projectedSparsity = (1 - totalNnz / totalCells) * 100;
    const denseBytes = totalCells * 8;
    const csrBytes = totalNnz * 12 + (nDocs + 1) * 4;
    return {
      nDocs,
      totalNnz,
      projectedSparsity,
      denseBytes,
      csrBytes,
      ratio: csrBytes > 0 ? denseBytes / csrBytes : 1,
    };
  }, [scaleDocsExp, scaleVocab, pipeline.avgTokensPerDoc]);

  const semanticComparison = useMemo(
    () => compareSentencePair(sentenceA, sentenceB, pipeline.config, pipeline),
    [sentenceA, sentenceB, pipeline]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-slate-500">Task 5 &amp; Task 6 · Systems &amp; Semantic Trade-offs</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          Sparse Matrix Analysis &amp; Real-World Questions
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
          Quantify matrix dimensions, zero density, and CSR storage savings on the active dataset, then examine
          why classical sparse bag-of-words representations break down at semantic and enterprise scale.
        </p>
      </div>

      {/* Task 5: Matrix Shape & Sparsity KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Matrix Shape (N × V)</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            ({sp.rows}, {sp.cols})
          </div>
          <div className="mt-1 text-xs text-slate-500">Identical for OHE, BoW, TF-IDF</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Matrix Sparsity</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-blue-800">
            {sp.sparsityPct.toFixed(2)}%
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            Density: {sp.densityPct.toFixed(2)}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Zero vs. Non-Zero Cells</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {sp.nonZeroCount.toLocaleString()}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            of {sp.totalCells.toLocaleString()} total entries
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">CSR vs. Dense Memory</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
            {sp.memoryReductionRatio.toFixed(1)}×
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            {formatBytes(sp.csrBytes)} vs {formatBytes(sp.denseBytesFloat64)}
          </div>
        </div>
      </div>

      {/* Spy Plot + Scale Memory Simulator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                05. Non-Zero Sparsity Pattern (Spy Plot)
              </h2>
              <p className="text-xs text-slate-500">
                Each blue dot represents one non-zero feature across {sp.rows} reviews (Y) × {sp.cols} vocabulary terms (X).
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {sp.zeroCount.toLocaleString()} zeros ({sp.sparsityPct.toFixed(2)}%)
            </span>
          </div>

          <div className="rounded-lg border border-slate-200 overflow-hidden bg-white">
            <canvas
              ref={canvasRef}
              className="block w-full h-[220px]"
              aria-label="Sparse matrix spy plot showing non-zero cells"
            />
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
            <span>Vocabulary Index 0</span>
            <span>All white area = redundant 0.0 cells</span>
            <span>Vocabulary Index {Math.max(0, sp.cols - 1)}</span>
          </div>
        </div>

        {/* Interactive Scale-Up Bottleneck Calculator */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Large-Scale Memory Bottleneck Simulator
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Project what happens when deploying dense vs. CSR matrices to production review catalogs.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="scale-docs" className="font-medium text-slate-700">
                  Catalog Size (Documents)
                </label>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {scaleProjection.nDocs.toLocaleString()} docs
                </span>
              </div>
              <input
                id="scale-docs"
                type="range"
                min={3}
                max={7}
                step={1}
                value={scaleDocsExp}
                onChange={(e) => setScaleDocsExp(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-700"
              />
              <div className="mt-0.5 flex justify-between font-mono text-[11px] text-slate-400">
                <span>1K</span>
                <span>10K</span>
                <span>100K</span>
                <span>1M</span>
                <span>10M</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Vocabulary Size (V)</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {scaleVocab.toLocaleString()} terms
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {[25000, 100000, 250000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setScaleVocab(v)}
                    className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      scaleVocab === v ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {(v / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 divide-y divide-slate-100 text-xs">
            <div className="flex justify-between py-1.5">
              <span className="text-slate-600">Projected Sparsity</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {scaleProjection.projectedSparsity.toFixed(4)}%
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-600">Dense float64 RAM</span>
              <span className="font-mono font-semibold tabular-nums text-red-700">
                {formatBytes(scaleProjection.denseBytes)}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-600">CSR Sparse RAM</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-700">
                {formatBytes(scaleProjection.csrBytes)}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-600">Compression Factor</span>
              <span className="font-mono font-semibold tabular-nums text-blue-800">
                {scaleProjection.ratio.toFixed(0)}× smaller
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Why Sparse Matrices Are Inefficient Explanation */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Why Sparse Matrices Are Inefficient for Large-Scale Systems
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 text-xs leading-relaxed text-slate-600">
          <div>
            <h3 className="font-semibold text-slate-900">1. Quadratic RAM Explosion</h3>
            <p className="mt-1">
              Dense storage scales as <code className="font-mono text-slate-800">O(N × V)</code>. At 1M reviews and a
              100k vocabulary (common with bigrams), a dense float64 matrix consumes ~800 GB of RAM even though 99.98%
              of entries are zeros.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">2. Wasted Compute &amp; Cache Misses</h3>
            <p className="mt-1">
              Standard matrix multiplications spend nearly all CPU/GPU cycles multiplying by zero. Even in CSR sparse
              format, indirect index lookups (<code className="font-mono text-slate-800">indices[]</code>) break CPU
              prefetching and SIMD vectorization.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">3. Curse of Dimensionality</h3>
            <p className="mt-1">
              In ultra-high-dimensional sparse spaces, pairwise Euclidean distances concentrate and tree-based models
              (Random Forests, XGBoost) become slow and prone to overfitting rare single-occurrence tokens.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">4. Industry Mitigations</h3>
            <p className="mt-1">
              Production teams mitigate sparsity using CSR/CSC compressed layouts, vocabulary pruning (
              <code className="font-mono text-slate-800">min_df</code>), <code className="font-mono">HashingVectorizer</code>,
              Truncated SVD (LSA), or dense neural embeddings (384–1536 dims).
            </p>
          </div>
        </div>
      </div>

      {/* Task 6: Real-World Questions + Live Semantic Blindness Sandbox */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-6">
        <div>
          <p className="text-xs font-medium text-slate-500">Task 6 · Conceptual &amp; Industry Analysis</p>
          <h2 className="mt-0.5 text-base font-semibold text-slate-900">
            Real-World NLP Questions &amp; Interactive Proof
          </h2>
        </div>

        {/* Interactive Semantic Blindness Sandbox */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Interactive Proof: BoW &amp; TF-IDF Semantic Blindness Lab
              </h3>
              <p className="text-xs text-slate-600">
                Test two sentences below to see why orthogonal vocabulary axes fail to capture synonyms or negation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {SEMANTIC_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSentenceA(preset.a);
                    setSentenceB(preset.b);
                  }}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-800 transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Sentence A</label>
              <input
                type="text"
                value={sentenceA}
                onChange={(e) => setSentenceA(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <div className="mt-1 font-mono text-[11px] text-slate-500">
                Tokens: [{semanticComparison.tokensA.join(', ')}]
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Sentence B</label>
              <input
                type="text"
                value={sentenceB}
                onChange={(e) => setSentenceB(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <div className="mt-1 font-mono text-[11px] text-slate-500">
                Tokens: [{semanticComparison.tokensB.join(', ')}]
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-slate-200 pt-3 text-xs">
            <div>
              <span className="text-slate-500">Shared Vocabulary Tokens: </span>
              <span className="font-mono font-semibold text-slate-900">
                {semanticComparison.sharedTokens.length > 0
                  ? semanticComparison.sharedTokens.join(', ')
                  : 'None (0 overlap)'}
              </span>
            </div>
            <div>
              <span className="text-slate-500">BoW Cosine Similarity: </span>
              <span className="font-mono font-semibold tabular-nums text-blue-800">
                {semanticComparison.bowCosine.toFixed(3)}
              </span>
            </div>
            <div>
              <span className="text-slate-500">TF-IDF Cosine Similarity: </span>
              <span className="font-mono font-semibold tabular-nums text-blue-800">
                {semanticComparison.tfidfCosine.toFixed(3)}
              </span>
            </div>
          </div>
        </div>

        {/* Structured Answers to the 3 Required Questions */}
        <div className="divide-y divide-slate-200 text-sm">
          <div className="py-4 first:pt-0">
            <h3 className="font-semibold text-slate-900">
              1. Why Bag of Words fails in understanding semantic meaning
            </h3>
            <p className="mt-1.5 text-slate-600 leading-relaxed">
              Bag of Words assigns every unique surface word its own independent, perpendicular dimension in{' '}
              <span className="font-mono text-xs">ℝ^V</span>. Because axes are strictly orthogonal, the vector space has
              no geometric notion of synonymy, hypernymy, or relatedness: <em>“great sound quality”</em> and{' '}
              <em>“excellent audio performance”</em> express identical praise yet produce a dot product and cosine
              similarity of <span className="font-mono font-semibold text-slate-900">0.000</span>. Furthermore, BoW
              discards grammar, word order, and negation scope—treating <em>“not good”</em> and <em>“good”</em> as
              highly overlapping vectors.
            </p>
          </div>

          <div className="py-4">
            <h3 className="font-semibold text-slate-900">
              2. When to use Bag of Words and TF-IDF in industry
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2 text-xs leading-relaxed text-slate-600">
              <div>
                <div className="font-semibold text-slate-800">Use Bag of Words when:</div>
                <ul className="mt-1 list-disc pl-4 space-y-1">
                  <li>Training fast Multinomial Naive Bayes baselines where integer word counts match generative assumptions.</li>
                  <li>Building exact-keyword spam filters, compliance monitors, or medical/legal code taggers.</li>
                  <li>Running lightweight analytics on short, standardized snippets where raw repetition directly signals intensity.</li>
                </ul>
              </div>
              <div>
                <div className="font-semibold text-slate-800">Use TF-IDF when:</div>
                <ul className="mt-1 list-disc pl-4 space-y-1">
                  <li>Powering inverted-index search &amp; retrieval engines (Elasticsearch / BM25 extensions) where exact product SKUs and rare terms matter.</li>
                  <li>Routing customer support tickets or triaging high-volume product reviews with Linear SVM / Logistic Regression on strict CPU latency budgets (&lt;2 ms).</li>
                  <li>Extracting interpretable topic keywords or establishing an explainable benchmark before deploying costly LLM embeddings.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="py-4 last:pb-0">
            <h3 className="font-semibold text-slate-900">
              3. Limitations of TF-IDF in real-world applications
            </h3>
            <ul className="mt-1.5 list-disc pl-5 space-y-1.5 text-slate-600 leading-relaxed text-xs sm:text-sm">
              <li>
                <strong className="font-medium text-slate-900">Synonymy &amp; Paraphrase Blindness:</strong> Fails to connect
                semantically equivalent customer complaints phrased with different words (e.g., <em>“snapped”</em> vs.{' '}
                <em>“cracked”</em> vs. <em>“broken hinge”</em>).
              </li>
              <li>
                <strong className="font-medium text-slate-900">Polysemy Ambiguity:</strong> Collapses different contextual meanings
                of the same spelling into one column (e.g., <em>“light weight”</em> vs. <em>“LED light”</em>).
              </li>
              <li>
                <strong className="font-medium text-slate-900">Out-of-Vocabulary (OOV) &amp; Typos:</strong> Misspellings,
                slang, emojis, and newly released product model numbers absent during training are silently ignored at inference.
              </li>
              <li>
                <strong className="font-medium text-slate-900">Static Corpus Drift &amp; Sparsity:</strong> IDF weights depend
                on the historical training corpus and degrade when review language shifts, while unigram/bigram matrices grow
                excessively high-dimensional on large catalogs.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
