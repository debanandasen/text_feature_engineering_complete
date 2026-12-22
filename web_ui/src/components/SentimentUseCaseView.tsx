import React, { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { PipelineOutput } from '../engine/nlpPipeline';
import { predictCustomReview, SentimentBenchmarkResult } from '../engine/sentimentModels';

interface SentimentUseCaseViewProps {
  pipeline: PipelineOutput;
  benchmark: SentimentBenchmarkResult;
  testRatio: number;
  regC: number;
  nbAlpha: number;
  onChangeParams: (next: { testRatio: number; regC: number; nbAlpha: number }) => void;
}

const TEST_REVIEW_PRESETS = [
  {
    label: 'Clear Positive',
    text: 'Outstanding noise cancellation and super comfortable ear cushions! Battery easily lasts thirty hours and pairing with my laptop was effortless.',
  },
  {
    label: 'Clear Negative',
    text: 'Left earbud stopped charging after two weeks and the cheap plastic hinge cracked. Bluetooth disconnects randomly during calls — terrible quality.',
  },
  {
    label: 'Mixed / Tricky',
    text: 'Sound clarity is crisp and bass feels balanced, but the microphone sounds muffled outdoors and battery drains faster than advertised.',
  },
];

export const SentimentUseCaseView: React.FC<SentimentUseCaseViewProps> = ({
  pipeline,
  benchmark,
  testRatio,
  regC,
  nbAlpha,
  onChangeParams,
}) => {
  const [customText, setCustomText] = useState(TEST_REVIEW_PRESETS[0].text);
  const [selectedCmTab, setSelectedCmTab] = useState<'lr' | 'nb'>('lr');

  const modelRows = useMemo(
    () => [
      {
        id: 'lr-bow',
        algorithm: 'Logistic Regression',
        feature: 'BoW',
        metrics: benchmark.logRegBow.metrics,
      },
      {
        id: 'lr-tfidf',
        algorithm: 'Logistic Regression',
        feature: 'TF-IDF',
        metrics: benchmark.logRegTfidf.metrics,
      },
      {
        id: 'nb-bow',
        algorithm: 'Multinomial Naive Bayes',
        feature: 'BoW',
        metrics: benchmark.nbBow.metrics,
      },
      {
        id: 'nb-tfidf',
        algorithm: 'Multinomial Naive Bayes',
        feature: 'TF-IDF',
        metrics: benchmark.nbTfidf.metrics,
      },
    ],
    [benchmark]
  );

  const livePrediction = useMemo(
    () => predictCustomReview(customText, pipeline, benchmark),
    [customText, pipeline, benchmark]
  );

  const cmBow = selectedCmTab === 'lr' ? benchmark.logRegBow.metrics : benchmark.nbBow.metrics;
  const cmTfidf = selectedCmTab === 'lr' ? benchmark.logRegTfidf.metrics : benchmark.nbTfidf.metrics;

  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-slate-500">Task 7 · Mini Use Case (Positive vs. Negative Reviews)</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          Sentiment Classification: BoW vs. TF-IDF Benchmark
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
          Real L2-regularized Logistic Regression and Multinomial Naive Bayes classifiers trained live in-browser on
          your preprocessed corpus ({benchmark.trainSize} train / {benchmark.testSize} stratified test reviews).
        </p>
      </div>

      {/* Model Hyperparameter Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">Stratified Test Split</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {Math.round(testRatio * 100)}% test ({benchmark.testSize} docs)
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {[0.15, 0.2, 0.25, 0.3].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChangeParams({ testRatio: r, regC, nbAlpha })}
                  className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    testRatio === r ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {Math.round(r * 100)}%
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="logreg-c" className="font-medium text-slate-700">
                Logistic Regression Regularization (C)
              </label>
              <span className="font-mono font-semibold tabular-nums text-slate-900">{regC.toFixed(1)}</span>
            </div>
            <input
              id="logreg-c"
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={regC}
              onChange={(e) => onChangeParams({ testRatio, regC: Number(e.target.value), nbAlpha })}
              className="mt-3 w-full accent-blue-700"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="nb-alpha" className="font-medium text-slate-700">
                Naive Bayes Laplace Smoothing (α)
              </label>
              <span className="font-mono font-semibold tabular-nums text-slate-900">{nbAlpha.toFixed(1)}</span>
            </div>
            <input
              id="nb-alpha"
              type="range"
              min={0.1}
              max={3.0}
              step={0.1}
              value={nbAlpha}
              onChange={(e) => onChangeParams({ testRatio, regC, nbAlpha: Number(e.target.value) })}
              className="mt-3 w-full accent-blue-700"
            />
          </div>
        </div>
      </div>

      {/* 4-Model Performance Comparison Table + Visual Bars */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-900">
            07. Model Evaluation Metrics (Held-Out Test Set)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Direct comparison of Bag of Words vs. TF-IDF features across Logistic Regression and Multinomial Naive Bayes.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-2.5 pl-5 pr-3">Classifier</th>
                <th className="py-2.5 px-3">Feature Matrix</th>
                <th className="py-2.5 px-3 text-right">Accuracy</th>
                <th className="py-2.5 px-3 text-right">Precision</th>
                <th className="py-2.5 px-3 text-right">Recall</th>
                <th className="py-2.5 px-3 text-right">F1-Score</th>
                <th className="py-2.5 pl-4 pr-5 w-48">F1 Visual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {modelRows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pl-5 pr-3 font-medium text-slate-900 whitespace-nowrap">{row.algorithm}</td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-700 whitespace-nowrap">{row.feature}</td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-right font-semibold text-slate-900">
                    {pct(row.metrics.accuracy)}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-right text-slate-700">
                    {pct(row.metrics.precision)}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-right text-slate-700">
                    {pct(row.metrics.recall)}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-right font-semibold text-blue-800">
                    {pct(row.metrics.f1)}
                  </td>
                  <td className="py-3 pl-4 pr-5">
                    <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded ${
                          row.feature === 'TF-IDF' ? 'bg-blue-700' : 'bg-slate-500'
                        }`}
                        style={{ width: `${Math.max(4, row.metrics.f1 * 100)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confusion Matrices + Learned Feature Weights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Confusion Matrices */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Confusion Matrices (BoW vs. TF-IDF)</h2>
              <p className="text-xs text-slate-500">Test predictions grouped by true vs. predicted label.</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setSelectedCmTab('lr')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCmTab === 'lr' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Logistic Reg
              </button>
              <button
                type="button"
                onClick={() => setSelectedCmTab('nb')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCmTab === 'nb' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Naive Bayes
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { title: 'Bag of Words (BoW)', m: cmBow },
              { title: 'TF-IDF Features', m: cmTfidf },
            ].map((panel) => (
              <div key={panel.title} className="space-y-2">
                <div className="text-xs font-medium text-slate-700">{panel.title}</div>
                <table className="w-full border-collapse border border-slate-200 text-center font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] text-slate-500">
                      <th className="border border-slate-200 py-1.5 px-2">Actual \ Pred</th>
                      <th className="border border-slate-200 py-1.5 px-2">Pos</th>
                      <th className="border border-slate-200 py-1.5 px-2">Neg</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-200 bg-slate-50 py-2 px-2 font-medium text-slate-600">
                        Pos
                      </td>
                      <td className="border border-slate-200 bg-emerald-50 py-2 px-2 font-semibold text-emerald-800">
                        {panel.m.tp} (TP)
                      </td>
                      <td className="border border-slate-200 py-2 px-2 text-slate-600">{panel.m.fn} (FN)</td>
                    </tr>
                    <tr>
                      <td className="border border-slate-200 bg-slate-50 py-2 px-2 font-medium text-slate-600">
                        Neg
                      </td>
                      <td className="border border-slate-200 py-2 px-2 text-slate-600">{panel.m.fp} (FP)</td>
                      <td className="border border-slate-200 bg-emerald-50 py-2 px-2 font-semibold text-emerald-800">
                        {panel.m.tn} (TN)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>

        {/* Learned Logistic Regression Weights */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Top Learned Feature Weights (Logistic Regression · TF-IDF)
            </h2>
            <p className="text-xs text-slate-500">
              Coefficients with the strongest positive and negative influence on the linear decision boundary.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-xs">
            <div>
              <div className="font-semibold text-emerald-800 mb-2">Strongest Positive Signals</div>
              <div className="divide-y divide-slate-100">
                {benchmark.logRegTfidf.topPositive.slice(0, 8).map((item) => (
                  <div key={item.term} className="flex justify-between py-1.5 font-mono tabular-nums">
                    <span className="text-slate-800">{item.term}</span>
                    <span className="font-medium text-emerald-700">+{item.weight.toFixed(3)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="font-semibold text-red-800 mb-2">Strongest Negative Signals</div>
              <div className="divide-y divide-slate-100">
                {benchmark.logRegTfidf.topNegative.slice(0, 8).map((item) => (
                  <div key={item.term} className="flex justify-between py-1.5 font-mono tabular-nums">
                    <span className="text-slate-800">{item.term}</span>
                    <span className="font-medium text-red-700">{item.weight.toFixed(3)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Live Review Classifier Sandbox */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Live Sentiment Inference Tester
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Type any unseen product review to test live predictions across all 4 trained BoW and TF-IDF classifiers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {TEST_REVIEW_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setCustomText(preset.text)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="live-review-input" className="sr-only">
            Test review text
          </label>
          <textarea
            id="live-review-input"
            rows={2}
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Enter a product review to classify..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Play className="h-3 w-3 text-blue-700" />
              Matched in-vocabulary tokens ({livePrediction.matchedTerms.length} / {livePrediction.tokens.length}):{' '}
              <span className="font-mono text-slate-700">
                {livePrediction.matchedTerms.length > 0 ? livePrediction.matchedTerms.join(', ') : 'none'}
              </span>
            </span>
          </div>
        </div>

        {/* 4-Model Live Prediction Output */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-200 pt-4">
          {livePrediction.models.map((m) => {
            const isPos = m.prediction === 'positive';
            const conf = isPos ? m.probPositive : 1 - m.probPositive;
            return (
              <div key={m.id} className="space-y-1.5">
                <div className="text-xs font-medium text-slate-600">
                  {m.algorithm} · <span className="font-mono">{m.featureType}</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span
                    className={`text-sm font-semibold ${
                      isPos ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {isPos ? 'Positive' : 'Negative'}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-700">
                    {(conf * 100).toFixed(1)}% conf.
                  </span>
                </div>
                <div className="h-1.5 w-full rounded bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded ${isPos ? 'bg-emerald-600' : 'bg-red-600'}`}
                    style={{ width: `${Math.max(4, conf * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Word-level contribution breakdown */}
        {livePrediction.tokenContributions.length > 0 && (
          <div className="border-t border-slate-200 pt-4">
            <div className="text-xs font-medium text-slate-700 mb-2">
              Token Contributions (Logistic Regression · TF-IDF)
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs tabular-nums">
              {livePrediction.tokenContributions.slice(0, 10).map((tc) => (
                <span key={tc.term} className="text-slate-700">
                  {tc.term}{' '}
                  <span className={tc.contribution >= 0 ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
                    ({tc.contribution >= 0 ? '+' : ''}
                    {tc.contribution.toFixed(3)})
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
