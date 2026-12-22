import React, { useMemo, useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { ProductReview } from '../data/reviewsDataset';
import { DEFAULT_PIPELINE_CONFIG, PipelineConfig, PipelineOutput } from '../engine/nlpPipeline';

interface PreprocessingVocabViewProps {
  reviews: ProductReview[];
  config: PipelineConfig;
  onChangeConfig: (next: PipelineConfig) => void;
  pipeline: PipelineOutput;
}

export const PreprocessingVocabView: React.FC<PreprocessingVocabViewProps> = ({
  reviews,
  config,
  onChangeConfig,
  pipeline,
}) => {
  const [selectedDocIdx, setSelectedDocIdx] = useState(0);
  const [vocabSearch, setVocabSearch] = useState('');
  const [vocabSort, setVocabSort] = useState<'freq' | 'tfidf' | 'idf' | 'alpha'>('freq');

  const safeIdx = Math.min(selectedDocIdx, Math.max(0, reviews.length - 1));
  const inspectedDoc = pipeline.docs[safeIdx];
  const inspectedReview = reviews[safeIdx];

  const top15 = pipeline.topByFrequency.slice(0, 15);
  const maxFreq = top15[0]?.totalCount || 1;

  const filteredVocab = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    const list = q
      ? pipeline.vocab.filter((v) => v.term.toLowerCase().includes(q))
      : [...pipeline.vocab];

    if (vocabSort === 'freq') list.sort((a, b) => b.totalCount - a.totalCount || a.term.localeCompare(b.term));
    else if (vocabSort === 'tfidf') list.sort((a, b) => b.meanTfidf - a.meanTfidf);
    else if (vocabSort === 'idf') list.sort((a, b) => b.idf - a.idf || b.totalCount - a.totalCount);
    else list.sort((a, b) => a.index - b.index);

    return list.slice(0, 80);
  }, [pipeline.vocab, vocabSearch, vocabSort]);

  const toggleOption = (key: 'lowercase' | 'removePunctuation' | 'removeStopwords' | 'lemmatize') => {
    onChangeConfig({ ...config, [key]: !config[key] });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">Task 1 &amp; Task 2 · Normalization &amp; Lexicon</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Text Preprocessing &amp; Vocabulary Creation
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Toggle preprocessing stages to observe real-time effects on token count, vocabulary compression,
            and frequency distributions across all {reviews.length} reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChangeConfig(DEFAULT_PIPELINE_CONFIG)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Pipeline
        </button>
      </div>

      {/* Task 1 Controls + Metrics Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Preprocessing Controls */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">01. Preprocessing Stages</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Each switch updates the vocabulary, matrices, sparsity, and ML models instantaneously.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {[
              {
                key: 'lowercase' as const,
                title: 'Convert to Lowercase',
                desc: 'Normalizes "Battery" and "battery" into a single token.',
                required: true,
              },
              {
                key: 'removePunctuation' as const,
                title: 'Remove Punctuation & Digits',
                desc: 'Strips symbols (!, ?, ., —) and standalone numbers.',
                required: true,
              },
              {
                key: 'removeStopwords' as const,
                title: 'Remove English Stopwords',
                desc: 'Filters high-frequency function words (the, and, a, with, for).',
                required: false,
              },
              {
                key: 'lemmatize' as const,
                title: 'Apply Lemmatization',
                desc: 'Maps inflected forms (headphones → headphone, stopped → stop).',
                required: false,
              },
            ].map((item) => {
              const active = config[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {item.title}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        · {item.required ? 'Core' : 'Optional'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={active}
                    onClick={() => toggleOption(item.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      active ? 'bg-blue-700' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                        active ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Vocabulary Threshold Sliders */}
          <div className="border-t border-slate-200 pt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="min-df-slider" className="font-medium text-slate-700">
                  Minimum Document Frequency (min_df)
                </label>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {config.minDf} {config.minDf === 1 ? 'doc' : 'docs'}
                </span>
              </div>
              <input
                id="min-df-slider"
                type="range"
                min={1}
                max={5}
                step={1}
                value={config.minDf}
                onChange={(e) => onChangeConfig({ ...config, minDf: Number(e.target.value) })}
                className="mt-2 w-full accent-blue-700"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-400">
                <span>1 (all words)</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5 (frequent only)</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Vocabulary Cap (max_features)</span>
                <span className="font-mono font-medium tabular-nums text-slate-900">
                  {config.maxFeatures === null ? 'Unlimited' : config.maxFeatures}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {[null, 100, 250, 500].map((cap) => (
                  <button
                    key={String(cap)}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, maxFeatures: cap })}
                    className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      config.maxFeatures === cap
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cap === null ? 'All' : cap}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Step-by-Step Live Inspection of a Single Review */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Live Pipeline Trace (Single Document Inspector)
              </h2>
              <p className="text-xs text-slate-500">
                Inspect how raw user text transforms at every preprocessing stage.
              </p>
            </div>
            <select
              aria-label="Select review to inspect"
              value={safeIdx}
              onChange={(e) => setSelectedDocIdx(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              {reviews.slice(0, 40).map((r, i) => (
                <option key={r.review_id} value={i}>
                  {r.review_id} ({r.sentiment}) — {r.product.slice(0, 26)}
                </option>
              ))}
            </select>
          </div>

          {inspectedDoc && inspectedReview && (
            <div className="divide-y divide-slate-100 text-sm">
              <div className="py-3 first:pt-0">
                <div className="text-xs font-medium text-slate-500">
                  1. Raw Input · {inspectedReview.platform} ·{' '}
                  <span className={inspectedReview.sentiment === 'positive' ? 'text-emerald-700' : 'text-red-700'}>
                    {inspectedReview.sentiment === 'positive' ? 'Positive' : 'Negative'}
                  </span>
                </div>
                <p className="mt-1 text-slate-800 leading-relaxed">{inspectedDoc.rawText}</p>
              </div>

              <div className="py-3">
                <div className="text-xs font-medium text-slate-500">
                  2. Lowercase &amp; Punctuation Cleaned
                </div>
                <p className="mt-1 font-mono text-xs text-slate-700 leading-relaxed">
                  {inspectedDoc.noPunctuation}
                </p>
              </div>

              <div className="py-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium">3. Tokenized Stream</span>
                  <span className="font-mono tabular-nums">{inspectedDoc.rawTokens.length} raw tokens</span>
                </div>
                <div className="mt-1.5 font-mono text-xs leading-relaxed text-slate-600">
                  [{inspectedDoc.rawTokens.map((t) => `"${t}"`).join(', ')}]
                </div>
              </div>

              <div className="py-3 last:pb-0">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-blue-800">
                    4. Final Output Tokens ({config.removeStopwords ? 'Stopwords Removed' : 'Stopwords Kept'} ·{' '}
                    {config.lemmatize ? 'Lemmatized' : 'Unlemmatized'})
                  </span>
                  <span className="font-mono font-medium tabular-nums text-blue-800">
                    {inspectedDoc.tokens.length} final tokens
                  </span>
                </div>
                <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200 p-3 font-mono text-xs leading-relaxed text-slate-900">
                  {inspectedDoc.tokens.length > 0 ? inspectedDoc.tokens.join('  ·  ') : '(no tokens remaining)'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Task 2 KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Vocabulary Size (V)</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {pipeline.vocab.length.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500">Unique indexed terms</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Processed Tokens</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {pipeline.totalProcessedTokens.toLocaleString()}
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            -{pipeline.tokenReductionPct.toFixed(1)}% from {pipeline.totalRawTokens.toLocaleString()} raw
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Avg. Tokens / Review</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {pipeline.avgTokensPerDoc.toFixed(1)}
          </div>
          <div className="mt-1 text-xs text-slate-500">After active filters</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Lexical Diversity</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {(pipeline.lexicalDiversity * 100).toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-slate-500">Type-token ratio (V / N)</div>
        </div>
      </div>

      {/* Task 2: Top Frequent Words Chart + Searchable Vocabulary Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Horizontal Frequency Chart */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">02. Top 15 Most Frequent Words</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Corpus-wide term frequency split by positive vs. negative reviews.
          </p>

          <div className="mt-4 space-y-2.5">
            {top15.map((entry) => {
              const totalW = (entry.totalCount / maxFreq) * 100;
              const posShare = entry.totalCount > 0 ? (entry.posCount / entry.totalCount) * 100 : 50;
              return (
                <div key={entry.term} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <div className="col-span-3 truncate font-mono font-medium text-slate-800" title={entry.term}>
                    {entry.term}
                  </div>
                  <div className="col-span-7">
                    <div className="h-4 w-full rounded bg-slate-100 overflow-hidden">
                      <div
                        className="flex h-full overflow-hidden rounded"
                        style={{ width: `${Math.max(4, totalW)}%` }}
                      >
                        <div
                          className="h-full bg-emerald-600/85"
                          style={{ width: `${posShare}%` }}
                          title={`Positive occurrences: ${entry.posCount}`}
                        />
                        <div
                          className="h-full bg-red-500/80"
                          style={{ width: `${100 - posShare}%` }}
                          title={`Negative occurrences: ${entry.negCount}`}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2 text-right font-mono tabular-nums text-slate-600">
                    {entry.totalCount}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-emerald-600/85" />
              Positive reviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-red-500/80" />
              Negative reviews
            </span>
          </div>
        </div>

        {/* Searchable Vocabulary Inspector */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={vocabSearch}
                onChange={(e) => setVocabSearch(e.target.value)}
                placeholder="Filter vocabulary terms..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {[
                { id: 'freq' as const, label: 'Frequency' },
                { id: 'tfidf' as const, label: 'Mean TF-IDF' },
                { id: 'idf' as const, label: 'Highest IDF' },
                { id: 'alpha' as const, label: 'Index (A–Z)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVocabSort(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    vocabSort === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[420px] overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <tr>
                  <th className="py-2 pl-4 pr-2 font-mono">Idx</th>
                  <th className="py-2 px-3">Term</th>
                  <th className="py-2 px-3 text-right">Total TF</th>
                  <th className="py-2 px-3 text-right">Doc Freq</th>
                  <th className="py-2 px-3 text-right">Smooth IDF</th>
                  <th className="py-2 pl-3 pr-4 text-right">Mean TF-IDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredVocab.map((v) => (
                  <tr key={v.index} className="hover:bg-slate-50/80">
                    <td className="py-2 pl-4 pr-2 font-mono tabular-nums text-slate-400">{v.index}</td>
                    <td className="py-2 px-3 font-mono font-medium text-slate-900">{v.term}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-700">{v.totalCount}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-700">
                      {v.docFreq} ({(v.docFreqRatio * 100).toFixed(0)}%)
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-700">
                      {v.idf.toFixed(3)}
                    </td>
                    <td className="py-2 pl-3 pr-4 font-mono tabular-nums text-right font-medium text-blue-800">
                      {v.meanTfidf.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-200 bg-slate-50/50 px-4 py-2 text-xs text-slate-500 font-mono tabular-nums">
            Showing top {filteredVocab.length} of {pipeline.vocab.length} vocabulary terms
          </div>
        </div>
      </div>
    </div>
  );
};
