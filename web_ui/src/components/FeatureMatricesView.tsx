import React, { useMemo, useState } from 'react';
import { ProductReview } from '../data/reviewsDataset';
import { PipelineOutput } from '../engine/nlpPipeline';

interface FeatureMatricesViewProps {
  reviews: ProductReview[];
  pipeline: PipelineOutput;
}

type MatrixMode = 'ohe' | 'bow' | 'tfidf';

export const FeatureMatricesView: React.FC<FeatureMatricesViewProps> = ({
  reviews,
  pipeline,
}) => {
  const [matrixMode, setMatrixMode] = useState<MatrixMode>('tfidf');
  const [selectedDocIdx, setSelectedDocIdx] = useState(0);
  const [docWindowStart, setDocWindowStart] = useState(0);

  const safeDocIdx = Math.min(selectedDocIdx, Math.max(0, reviews.length - 1));
  const topCols = useMemo(() => pipeline.topByFrequency.slice(0, 14), [pipeline.topByFrequency]);

  const rowsSource =
    matrixMode === 'ohe'
      ? pipeline.oheRows
      : matrixMode === 'bow'
      ? pipeline.bowRows
      : pipeline.tfidfRows;

  const visibleDocIndices = useMemo(() => {
    const end = Math.min(reviews.length, docWindowStart + 10);
    const indices: number[] = [];
    for (let i = docWindowStart; i < end; i++) indices.push(i);
    return indices;
  }, [reviews.length, docWindowStart]);

  // Single-document anatomy breakdown (OHE vs BoW vs TF-IDF side by side for active review)
  const docAnatomy = useMemo(() => {
    const bow = pipeline.bowRows[safeDocIdx];
    const tfidf = pipeline.tfidfRows[safeDocIdx];
    if (!bow || !tfidf) return [];
    const items = Array.from(bow.entries()).map(([colIdx, tf]) => {
      const entry = pipeline.vocab[colIdx];
      const rawScore = tf * entry.idf;
      const normScore = tfidf.get(colIdx) ?? 0;
      return {
        index: colIdx,
        term: entry.term,
        ohe: 1,
        tf,
        df: entry.docFreq,
        idf: entry.idf,
        rawScore,
        tfidf: normScore,
      };
    });
    items.sort((a, b) => b.tfidf - a.tfidf);
    return items;
  }, [pipeline, safeDocIdx]);

  // Real data points for the IDF decay curve (sampling unique document frequencies across vocab)
  const idfCurvePoints = useMemo(() => {
    const N = Math.max(1, reviews.length);
    const maxDf = Math.max(10, pipeline.topByFrequency[0]?.docFreq ?? 10);
    const curve: { df: number; idf: number }[] = [];
    for (let df = 1; df <= maxDf; df++) {
      curve.push({ df, idf: Math.log((1 + N) / (1 + df)) + 1 });
    }
    // Pick 6 representative labeled terms spread across the DF range
    const sortedByDf = [...pipeline.vocab].sort((a, b) => a.docFreq - b.docFreq);
    const sampleIndices = [0, 0.25, 0.55, 0.8, 0.94, 0.999].map((p) =>
      Math.min(sortedByDf.length - 1, Math.floor(p * (sortedByDf.length - 1)))
    );
    const labeledTerms = Array.from(new Set(sampleIndices))
      .map((i) => sortedByDf[i])
      .filter(Boolean);
    return { curve, maxDf, labeledTerms, maxIdf: Math.log((1 + N) / 2) + 1 };
  }, [pipeline, reviews.length]);

  const topDistinctiveTerms = useMemo(() => {
    return pipeline.vocab
      .filter((v) => v.docFreq >= 2 && v.docFreq <= Math.max(5, Math.floor(reviews.length * 0.1)))
      .sort((a, b) => b.maxTfidf - a.maxTfidf)
      .slice(0, 6);
  }, [pipeline.vocab, reviews.length]);

  const commonLowIdfTerms = useMemo(() => {
    return [...pipeline.vocab].sort((a, b) => a.idf - b.idf).slice(0, 6);
  }, [pipeline.vocab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">Task 3 &amp; Task 4 · Vectorization &amp; Weighting</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Feature Matrices &amp; Comparison Analysis
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Explore document-level One Hot Encoding, Bag of Words (<code className="font-mono text-xs">CountVectorizer</code>),
            and L2-normalized TF-IDF (<code className="font-mono text-xs">TfidfVectorizer</code>) computed live on the active corpus.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 shrink-0">
          {[
            { id: 'ohe' as const, label: 'One Hot (OHE)' },
            { id: 'bow' as const, label: 'Bag of Words' },
            { id: 'tfidf' as const, label: 'TF-IDF' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMatrixMode(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                matrixMode === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Document-Term Matrix Explorer */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              03. Document-Term Matrix Slice ·{' '}
              <span className="font-mono font-normal text-slate-500">
                Shape ({pipeline.sparsity.rows}, {pipeline.sparsity.cols})
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Showing 10 documents × top 14 frequent vocabulary features. Click any row to inspect its complete vector below.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              disabled={docWindowStart === 0}
              onClick={() => setDocWindowStart((s) => Math.max(0, s - 10))}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              Prev 10 Docs
            </button>
            <button
              type="button"
              disabled={docWindowStart + 10 >= reviews.length}
              onClick={() => setDocWindowStart((s) => Math.min(Math.max(0, reviews.length - 10), s + 10))}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              Next 10 Docs
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-500">
                <th className="py-2.5 pl-4 pr-3 whitespace-nowrap">Document</th>
                {topCols.map((col) => (
                  <th key={col.index} className="py-2.5 px-2 text-right font-mono whitespace-nowrap">
                    {col.term}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums">
              {visibleDocIndices.map((docIdx) => {
                const rowMap = rowsSource[docIdx];
                const isSelected = docIdx === safeDocIdx;
                return (
                  <tr
                    key={reviews[docIdx].review_id}
                    onClick={() => setSelectedDocIdx(docIdx)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-2 pl-4 pr-3 font-medium text-slate-800 whitespace-nowrap">
                      {reviews[docIdx].review_id}
                    </td>
                    {topCols.map((col) => {
                      const val = rowMap?.get(col.index) ?? 0;
                      const isNz = val > 0;
                      return (
                        <td
                          key={col.index}
                          className={`py-2 px-2 text-right ${
                            isNz
                              ? 'bg-blue-700/10 font-semibold text-blue-900'
                              : 'text-slate-300'
                          }`}
                        >
                          {matrixMode === 'tfidf' ? (isNz ? val.toFixed(2) : '0') : val}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Single-Document Exact Formula Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Single-Review Vector Comparison (OHE vs. BoW vs. TF-IDF)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Inspect exact smooth-IDF and L2-normalized weights for every non-zero term in the selected review.
            </p>
          </div>
          <select
            aria-label="Choose review for vector breakdown"
            value={safeDocIdx}
            onChange={(e) => setSelectedDocIdx(Number(e.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            {reviews.slice(0, 50).map((r, i) => (
              <option key={r.review_id} value={i}>
                {r.review_id} · {r.sentiment} · {r.product.slice(0, 26)}
              </option>
            ))}
          </select>
        </div>

        <p className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 leading-relaxed">
          “{reviews[safeDocIdx]?.review_text}”
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2 pr-3">Term</th>
                <th className="py-2 px-3 text-right">OHE</th>
                <th className="py-2 px-3 text-right">BoW (TF)</th>
                <th className="py-2 px-3 text-right">Doc Freq (df)</th>
                <th className="py-2 px-3 text-right">Smooth IDF</th>
                <th className="py-2 px-3 text-right">TF × IDF</th>
                <th className="py-2 pl-3 text-right">Normalized TF-IDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {docAnatomy.map((row) => (
                <tr key={row.index} className="hover:bg-slate-50/70">
                  <td className="py-2 pr-3 font-medium text-slate-900">{row.term}</td>
                  <td className="py-2 px-3 text-right text-slate-600">{row.ohe}</td>
                  <td className="py-2 px-3 text-right text-slate-800">{row.tf}</td>
                  <td className="py-2 px-3 text-right text-slate-600">
                    {row.df} / {reviews.length}
                  </td>
                  <td className="py-2 px-3 text-right text-slate-700">{row.idf.toFixed(4)}</td>
                  <td className="py-2 px-3 text-right text-slate-700">{row.rawScore.toFixed(4)}</td>
                  <td className="py-2 pl-3 text-right font-semibold text-blue-800">{row.tfidf.toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task 4: Comprehensive Comparison Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            04. OHE vs. Bag of Words vs. TF-IDF Comparison Table
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Side-by-side structural and mathematical comparison grounded in the current ({pipeline.sparsity.rows} ×{' '}
            {pipeline.sparsity.cols}) feature space.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 pl-5 pr-4 w-44">Dimension</th>
                <th className="py-3 px-4">One Hot Encoding (OHE)</th>
                <th className="py-3 px-4">Bag of Words (CountVectorizer)</th>
                <th className="py-3 pl-4 pr-5">TF-IDF (TfidfVectorizer)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs leading-relaxed text-slate-700 align-top">
              <tr>
                <td className="py-3 pl-5 pr-4 font-medium text-slate-900">Cell Values</td>
                <td className="py-3 px-4 font-mono">Binary {'{0, 1}'}</td>
                <td className="py-3 px-4 font-mono">Integer counts {'{0, 1, 2, ...}'}</td>
                <td className="py-3 pl-4 pr-5 font-mono">L2-normalized float [0.00, 1.00]</td>
              </tr>
              <tr>
                <td className="py-3 pl-5 pr-4 font-medium text-slate-900">Word Frequency</td>
                <td className="py-3 px-4">Ignored — appearing 1× or 5× produces identical 1.</td>
                <td className="py-3 px-4">Preserved linearly — repeated words grow vector norm.</td>
                <td className="py-3 pl-4 pr-5">Preserved and scaled by inverse corpus rarity (IDF).</td>
              </tr>
              <tr>
                <td className="py-3 pl-5 pr-4 font-medium text-slate-900">Common Words</td>
                <td className="py-3 px-4">Treated identically to rare discriminative terms.</td>
                <td className="py-3 px-4">Frequent domain words dominate dot products and distance.</td>
                <td className="py-3 pl-4 pr-5">Automatically penalized via logarithmic IDF decay.</td>
              </tr>
              <tr>
                <td className="py-3 pl-5 pr-4 font-medium text-slate-900">Length Bias</td>
                <td className="py-3 px-4">Longer reviews activate more 1s.</td>
                <td className="py-3 px-4">High bias toward verbose documents unless normalized.</td>
                <td className="py-3 pl-4 pr-5">Eliminated — every document vector has unit L2 norm (1.0).</td>
              </tr>
              <tr>
                <td className="py-3 pl-5 pr-4 font-medium text-slate-900">Semantic Meaning</td>
                <td className="py-3 px-4">None (orthogonal one-hot dimensions).</td>
                <td className="py-3 px-4">None (discards word order and synonyms).</td>
                <td className="py-3 pl-4 pr-5">None (captures lexical salience, not conceptual similarity).</td>
              </tr>
              <tr>
                <td className="py-3 pl-5 pr-4 font-medium text-slate-900">Best Production Fit</td>
                <td className="py-3 px-4">Boolean rule triggers, short tags, Bernoulli Naive Bayes.</td>
                <td className="py-3 px-4">Multinomial Naive Bayes, exact frequency auditing, spam filters.</td>
                <td className="py-3 pl-4 pr-5">Search retrieval, Logistic Regression / Linear SVM classifiers.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Task 4 Proof: Live IDF Decay Curve + Important vs Common Words */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Why Common Words Receive Lower Weight in TF-IDF
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Scikit-learn computes smooth IDF as{' '}
              <code className="font-mono text-slate-900">idf(t) = ln((1 + N) / (1 + df(t))) + 1</code>. As a word
              appears across more reviews (higher <code className="font-mono">df</code>), its ratio approaches 1 and
              its logarithm collapses toward 0 — shrinking its weight relative to rare, topic-specific terms.
            </p>
          </div>

          {/* Live SVG IDF Curve */}
          <div className="mt-4">
            <svg viewBox="0 0 540 220" className="w-full h-auto" role="img" aria-label="IDF Weight Decay Curve">
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = 24 + frac * 156;
                const val = idfCurvePoints.maxIdf * (1 - frac) + 1 * frac;
                return (
                  <g key={frac}>
                    <line x1={48} y1={y} x2={520} y2={y} stroke="#E2E8F0" strokeWidth={1} />
                    <text x={42} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                      {val.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1={48} y1={180} x2={520} y2={180} stroke="#94A3B8" strokeWidth={1} />
              <line x1={48} y1={24} x2={48} y2={180} stroke="#94A3B8" strokeWidth={1} />

              {/* Curve path */}
              <path
                d={idfCurvePoints.curve
                  .map((pt, i) => {
                    const x = 48 + ((pt.df - 1) / Math.max(1, idfCurvePoints.maxDf - 1)) * 468;
                    const y =
                      180 - ((pt.idf - 1) / Math.max(0.1, idfCurvePoints.maxIdf - 1)) * 152;
                    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth={2.25}
              />

              {/* Labeled Corpus Terms on the Curve */}
              {idfCurvePoints.labeledTerms.map((termEntry, idx) => {
                const x =
                  48 + ((termEntry.docFreq - 1) / Math.max(1, idfCurvePoints.maxDf - 1)) * 468;
                const y =
                  180 -
                  ((termEntry.idf - 1) / Math.max(0.1, idfCurvePoints.maxIdf - 1)) * 152;
                const anchor = x > 430 ? 'end' : 'start';
                const dx = x > 430 ? -8 : 8;
                const dy = idx % 2 === 0 ? -10 : 14;
                return (
                  <g key={termEntry.term}>
                    <circle cx={x} cy={y} r={4} fill="#1D4ED8" stroke="#FFFFFF" strokeWidth={1.5} />
                    <text
                      x={x + dx}
                      y={y + dy}
                      textAnchor={anchor}
                      className="fill-slate-800 text-[10px] font-mono font-medium"
                    >
                      {termEntry.term} (df={termEntry.docFreq})
                    </text>
                  </g>
                );
              })}

              {/* Axis labels */}
              <text x={284} y={208} textAnchor="middle" className="fill-slate-500 text-[11px]">
                Document Frequency df(t) — Number of reviews containing term
              </text>
              <text
                x={14}
                y={102}
                textAnchor="middle"
                transform="rotate(-90 14 102)"
                className="fill-slate-500 text-[11px]"
              >
                IDF Weight
              </text>
            </svg>
          </div>
        </div>

        {/* Right: Most Important vs Down-weighted Words in Current Corpus */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              High-Importance Terms (Peak TF-IDF)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Specific praise or defect indicators appearing in targeted reviews earn the strongest weights.
            </p>
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {topDistinctiveTerms.map((t) => (
                <div key={t.term} className="flex items-center justify-between py-1.5">
                  <span className="font-mono font-medium text-slate-900">{t.term}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    df={t.docFreq} · idf={t.idf.toFixed(2)} · max={t.maxTfidf.toFixed(3)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Down-Weighted Common Words (Lowest IDF)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Domain-generic words shared across positive and negative reviews carry lower discriminative power.
            </p>
            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {commonLowIdfTerms.map((t) => (
                <div key={t.term} className="flex items-center justify-between py-1.5">
                  <span className="font-mono font-medium text-slate-800">{t.term}</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    df={t.docFreq} ({(t.docFreqRatio * 100).toFixed(0)}%) · idf={t.idf.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
