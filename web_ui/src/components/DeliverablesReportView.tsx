import React, { useMemo, useState } from 'react';
import {
  Download,
  Printer,
  Copy,
  Check,
  FileCode2,
  FileSpreadsheet,
  FileText,
  BookOpen,
  FolderArchive,
} from 'lucide-react';
import { ProductReview } from '../data/reviewsDataset';
import { formatBytes, PipelineOutput } from '../engine/nlpPipeline';
import { SentimentBenchmarkResult } from '../engine/sentimentModels';
import {
  downloadTextFile,
  exportAllDeliverablesZip,
  exportDatasetCSV,
  generateConsoleOutputSummary,
  generateJupyterNotebookJSON,
  generateMarkdownReport,
  generateModularPythonScript,
  generateTechnicalDocumentation,
} from '../engine/exporters';
import { downloadTechnicalDocPdf } from '../engine/technicalDocPdf';

interface DeliverablesReportViewProps {
  reviews: ProductReview[];
  pipeline: PipelineOutput;
  benchmark: SentimentBenchmarkResult;
}

export const DeliverablesReportView: React.FC<DeliverablesReportViewProps> = ({
  reviews,
  pipeline,
  benchmark,
}) => {
  const [previewTab, setPreviewTab] = useState<'report' | 'techdocs' | 'console' | 'python'>('report');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);
  const [zipDone, setZipDone] = useState(false);

  const consoleOutput = useMemo(
    () => generateConsoleOutputSummary(reviews, pipeline, benchmark),
    [reviews, pipeline, benchmark]
  );
  const pythonScript = useMemo(
    () => generateModularPythonScript(reviews, pipeline, benchmark),
    [reviews, pipeline, benchmark]
  );
  const markdownReport = useMemo(
    () => generateMarkdownReport(reviews, pipeline, benchmark),
    [reviews, pipeline, benchmark]
  );
  const technicalDocs = useMemo(
    () => generateTechnicalDocumentation(reviews, pipeline, benchmark),
    [reviews, pipeline, benchmark]
  );

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      await exportAllDeliverablesZip(reviews, pipeline, benchmark);
      setZipDone(true);
      setTimeout(() => setZipDone(false), 2400);
    } finally {
      setZipping(false);
    }
  };

  const handleDownloadNotebook = () => {
    const ipynb = generateJupyterNotebookJSON(reviews, pipeline, benchmark);
    downloadTextFile('text_feature_engineering_pipeline.ipynb', ipynb, 'application/x-ipynb+json');
  };

  const handleDownloadPython = () => {
    downloadTextFile('text_feature_pipeline.py', pythonScript, 'text/x-python;charset=utf-8');
  };

  const handleDownloadReportMd = () => {
    downloadTextFile('Text_Feature_Engineering_Report.md', markdownReport, 'text/markdown;charset=utf-8');
  };

  const handleDownloadTechDocs = () => {
    downloadTextFile('TECHNICAL_DOCUMENTATION.md', technicalDocs, 'text/markdown;charset=utf-8');
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures safely
    }
  };

  const sp = pipeline.sparsity;
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  const bestModel = useMemo(() => {
    return [
      { name: 'Logistic Regression + BoW', f1: benchmark.logRegBow.metrics.f1, acc: benchmark.logRegBow.metrics.accuracy },
      { name: 'Logistic Regression + TF-IDF', f1: benchmark.logRegTfidf.metrics.f1, acc: benchmark.logRegTfidf.metrics.accuracy },
      { name: 'Multinomial Naive Bayes + BoW', f1: benchmark.nbBow.metrics.f1, acc: benchmark.nbBow.metrics.accuracy },
      { name: 'Multinomial Naive Bayes + TF-IDF', f1: benchmark.nbTfidf.metrics.f1, acc: benchmark.nbTfidf.metrics.accuracy },
    ].sort((a, b) => b.f1 - a.f1 || b.acc - a.acc)[0];
  }, [benchmark]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">Deliverables 1–5 · Submission Package</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Assignment Exports &amp; Executive Report
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Download all deliverables together in a single ZIP archive or export individual files synchronized
            with your active dataset and live benchmark metrics.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={zipping}
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {zipDone ? <Check className="h-3.5 w-3.5" /> : <FolderArchive className="h-3.5 w-3.5" />}
            {zipping ? 'Building ZIP...' : zipDone ? 'ZIP Downloaded' : 'Download All (.zip)'}
          </button>
          <button
            type="button"
            onClick={() => downloadTechnicalDocPdf(reviews, pipeline, benchmark)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Tech Docs (.pdf)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Complete ZIP Archive Manifest */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-900">
            Complete Submission &amp; Web UI Archive ·{' '}
            <span className="font-mono text-xs font-normal text-slate-500">
              text_feature_engineering_complete.zip
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-600 leading-relaxed">
            python_assignment/ (.ipynb · .py · scraper · .csv · reports) + web_ui/ (React + Vite app) +
            TECHNICAL_DOCUMENTATION.pdf &amp; .md + README.md
          </p>
        </div>
        <button
          type="button"
          disabled={zipping}
          onClick={handleDownloadZip}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          {zipping ? 'Packaging...' : 'Download Full ZIP'}
        </button>
      </div>

      {/* Deliverable Export Cards */}
      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <BookOpen className="h-4 w-4 text-blue-700" />
              Deliverable 1
            </div>
            <h2 className="mt-1.5 text-sm font-semibold text-slate-900">Jupyter Notebook (.ipynb)</h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Complete nbformat 4.5 notebook with Markdown explanations and runnable sklearn code for Tasks 1–7.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadNotebook}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Download .ipynb
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileCode2 className="h-4 w-4 text-blue-700" />
              Deliverable 2
            </div>
            <h2 className="mt-1.5 text-sm font-semibold text-slate-900">Modular Python Code (.py)</h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Clean, type-annotated Python module separating preprocessing, vectorization, sparsity, and modeling.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadPython}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Download .py
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileSpreadsheet className="h-4 w-4 text-blue-700" />
              Deliverable 3
            </div>
            <h2 className="mt-1.5 text-sm font-semibold text-slate-900">Product Reviews CSV</h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Clean {reviews.length}-row dataset with <code className="font-mono">review_text</code>, platform, rating,
              and sentiment columns.
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportDatasetCSV(reviews)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Download .csv
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileText className="h-4 w-4 text-blue-700" />
              Deliverable 5
            </div>
            <h2 className="mt-1.5 text-sm font-semibold text-slate-900">Short Report (1–2 Pages)</h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Observations, comparison tables, sparsity calculations, and conclusions populated from live results.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadReportMd}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Download .md
          </button>
        </div>
      </div>

      {/* Preview Tabs */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {[
            { id: 'report' as const, label: 'Formatted Report (1–2 Pages)' },
            { id: 'techdocs' as const, label: 'Technical Documentation' },
            { id: 'console' as const, label: 'Console Output Capture' },
            { id: 'python' as const, label: 'Modular Python Source' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPreviewTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                previewTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {previewTab === 'techdocs' && (
            <>
              <button
                type="button"
                onClick={() => downloadTechnicalDocPdf(reviews, pipeline, benchmark)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={handleDownloadTechDocs}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Download .md
              </button>
            </>
          )}
          {previewTab !== 'report' && (
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  previewTab,
                  previewTab === 'techdocs'
                    ? technicalDocs
                    : previewTab === 'console'
                    ? consoleOutput
                    : pythonScript
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              {copiedKey === previewTab ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedKey === previewTab ? 'Copied' : 'Copy Text'}
            </button>
          )}
        </div>
      </div>

      {/* Formatted Print-Ready 1-2 Page Report */}
      {previewTab === 'report' && (
        <article className="print-report rounded-xl border border-slate-200 bg-white p-6 sm:p-8 max-w-4xl space-y-6 text-sm leading-relaxed text-slate-700">
          <header className="border-b border-slate-200 pb-4">
            <div className="text-xs font-medium text-slate-500">
              Technical Summary Report · Real-World NLP Feature Engineering Pipeline
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Evaluating One Hot Encoding, Bag of Words, and TF-IDF on Product Reviews
            </h2>
            <div className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
              Corpus: {reviews.length} E-Commerce Reviews · Vocabulary: {pipeline.vocab.length} Terms ·
              Sparsity: {sp.sparsityPct.toFixed(2)}%
            </div>
          </header>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">1. Dataset &amp; Preprocessing Findings</h3>
            <p>
              We processed a balanced real-world consumer electronics dataset of{' '}
              <strong className="font-semibold text-slate-900">{reviews.length} product reviews</strong> (
              {reviews.filter((r) => r.sentiment === 'positive').length} positive,{' '}
              {reviews.filter((r) => r.sentiment === 'negative').length} negative). Applying lowercase normalization,
              punctuation removal, stopword filtering ({pipeline.config.removeStopwords ? 'enabled' : 'disabled'}), and
              lemmatization ({pipeline.config.lemmatize ? 'enabled' : 'disabled'}) compressed the raw corpus from{' '}
              <span className="font-mono tabular-nums">{pipeline.totalRawTokens.toLocaleString()}</span> tokens to{' '}
              <span className="font-mono tabular-nums">{pipeline.totalProcessedTokens.toLocaleString()}</span> tokens (
              <span className="font-mono tabular-nums">-{pipeline.tokenReductionPct.toFixed(1)}%</span> noise reduction),
              producing a clean vocabulary of{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {pipeline.vocab.length.toLocaleString()} unique terms
              </span>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">2. Feature Representation &amp; TF-IDF Weighting</h3>
            <p>
              All three document-term matrices share identical shape{' '}
              <span className="font-mono tabular-nums">
                ({sp.rows}, {sp.cols})
              </span>
              . While One Hot Encoding discards repetition and Bag of Words allows frequent neutral nouns (e.g.,{' '}
              <span className="font-mono text-xs">
                {pipeline.topByFrequency
                  .slice(0, 4)
                  .map((v) => v.term)
                  .join(', ')}
              </span>
              ) to dominate vector norms, TF-IDF penalizes ubiquitous terms through smooth logarithmic IDF scaling and
              normalizes document vectors to unit L2 length. Consequently, targeted sentiment indicators retain higher
              relative magnitude.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">3. Sparse Matrix Efficiency</h3>
            <p>
              Only <span className="font-mono tabular-nums">{sp.nonZeroCount.toLocaleString()}</span> of{' '}
              <span className="font-mono tabular-nums">{sp.totalCells.toLocaleString()}</span> cells are non-zero,
              resulting in <strong className="font-mono tabular-nums text-slate-900">{sp.sparsityPct.toFixed(2)}% sparsity</strong>.
              Compressed Sparse Row (CSR) storage requires{' '}
              <span className="font-mono tabular-nums">{formatBytes(sp.csrBytes)}</span> compared to{' '}
              <span className="font-mono tabular-nums">{formatBytes(sp.denseBytesFloat64)}</span> for dense float64
              arrays (<span className="font-mono tabular-nums">{sp.memoryReductionRatio.toFixed(1)}×</span> memory
              savings). At million-document scale, dense feature matrices become infeasible due to quadratic memory
              growth and wasted zero multiplications.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">4. Sentiment Classification Performance</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-slate-200 text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600">
                    <th className="border border-slate-200 py-2 px-3">Model</th>
                    <th className="border border-slate-200 py-2 px-3">Features</th>
                    <th className="border border-slate-200 py-2 px-3 text-right">Accuracy</th>
                    <th className="border border-slate-200 py-2 px-3 text-right">Precision</th>
                    <th className="border border-slate-200 py-2 px-3 text-right">Recall</th>
                    <th className="border border-slate-200 py-2 px-3 text-right">F1-Score</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  {[
                    { m: 'Logistic Regression', f: 'BoW', r: benchmark.logRegBow.metrics },
                    { m: 'Logistic Regression', f: 'TF-IDF', r: benchmark.logRegTfidf.metrics },
                    { m: 'Multinomial Naive Bayes', f: 'BoW', r: benchmark.nbBow.metrics },
                    { m: 'Multinomial Naive Bayes', f: 'TF-IDF', r: benchmark.nbTfidf.metrics },
                  ].map((row) => (
                    <tr key={`${row.m}-${row.f}`}>
                      <td className="border border-slate-200 py-2 px-3 font-sans font-medium text-slate-900">
                        {row.m}
                      </td>
                      <td className="border border-slate-200 py-2 px-3">{row.f}</td>
                      <td className="border border-slate-200 py-2 px-3 text-right">{pct(row.r.accuracy)}</td>
                      <td className="border border-slate-200 py-2 px-3 text-right">{pct(row.r.precision)}</td>
                      <td className="border border-slate-200 py-2 px-3 text-right">{pct(row.r.recall)}</td>
                      <td className="border border-slate-200 py-2 px-3 text-right font-semibold text-blue-800">
                        {pct(row.r.f1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">5. Observations &amp; Conclusions</h3>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong className="font-medium text-slate-900">Best Configuration:</strong> {bestModel.name} achieved{' '}
                <span className="font-mono tabular-nums font-semibold">{pct(bestModel.acc)}</span> accuracy and{' '}
                <span className="font-mono tabular-nums font-semibold">{pct(bestModel.f1)}</span> F1-score on the
                stratified test split ({benchmark.testSize} reviews).
              </li>
              <li>
                <strong className="font-medium text-slate-900">Engineering Trade-off:</strong> Classical TF-IDF with
                linear models provides transparent feature attribution and sub-millisecond CPU inference, making it an
                ideal production baseline for e-commerce review triage.
              </li>
              <li>
                <strong className="font-medium text-slate-900">Next Step for Semantic Complexity:</strong> Because BoW
                and TF-IDF cannot resolve synonyms, sarcasm, or multi-word negation, teams should upgrade to dense
                contextual embeddings only where error analysis confirms semantic ambiguity is the primary bottleneck.
              </li>
            </ul>
          </section>
        </article>
      )}

      {/* Technical Documentation Preview */}
      {previewTab === 'techdocs' && (
        <pre className="max-h-[640px] overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-5 font-mono text-xs leading-relaxed text-slate-100">
          <code>{technicalDocs}</code>
        </pre>
      )}

      {/* Console Output Capture (Deliverable 4: Screenshot-ready output) */}
      {previewTab === 'console' && (
        <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-5 font-mono text-xs leading-relaxed text-slate-100">
          <code>{consoleOutput}</code>
        </pre>
      )}

      {/* Modular Python Code Preview */}
      {previewTab === 'python' && (
        <pre className="max-h-[600px] overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-5 font-mono text-xs leading-relaxed text-slate-100">
          <code>{pythonScript}</code>
        </pre>
      )}
    </div>
  );
};
