import { jsPDF } from 'jspdf';
import { ProductReview } from '../data/reviewsDataset';
import { formatBytes, PipelineOutput } from './nlpPipeline';
import { SentimentBenchmarkResult } from './sentimentModels';

/**
 * Generates a crisp, multi-page vector PDF Technical Documentation document
 * covering dual-runtime architecture, end-to-end vector flow diagram, core
 * programming & UI languages, module map, formulas, and live benchmark results.
 */
function buildTechnicalDocPdf(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth(); // 210mm
  const pageH = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageH - 18) {
      doc.addPage();
      y = 18;
    }
  };

  const drawSectionHeader = (num: string, title: string) => {
    ensureSpace(14);
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(`${num}. ${title}`, margin, y);
    y += 2;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.line(margin, y, pageW - margin, y);
    y += 5.5;
  };

  const drawParagraph = (text: string, fontSize = 9.5, color: [number, number, number] = [51, 65, 85]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentW) as string[];
    const lineH = fontSize * 0.46;
    ensureSpace(lines.length * lineH + 2);
    doc.text(lines, margin, y);
    y += lines.length * lineH + 2.5;
  };

  const drawTable = (headers: string[], rows: string[][], colWidths: number[]) => {
    const headerH = 7;
    const padX = 2.2;
    const padY = 2.2;

    const renderHeader = () => {
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.25);
      doc.rect(margin, y, contentW, headerH, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      let cx = margin;
      headers.forEach((h, idx) => {
        doc.text(h, cx + padX, y + 4.8);
        cx += colWidths[idx];
      });
      y += headerH;
    };

    ensureSpace(headerH + 10);
    renderHeader();

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const wrappedCols = row.map((cell, idx) =>
        doc.splitTextToSize(cell, Math.max(10, colWidths[idx] - padX * 2)) as string[]
      );
      const maxLines = Math.max(...wrappedCols.map((c) => c.length));
      const rowH = Math.max(6.5, maxLines * 3.8 + padY * 2);

      if (y + rowH > pageH - 18) {
        doc.addPage();
        y = 18;
        renderHeader();
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
      }

      if (r % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentW, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.2);
      doc.rect(margin, y, contentW, rowH, 'S');

      let cx = margin;
      wrappedCols.forEach((lines, idx) => {
        doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
        doc.setTextColor(idx === 0 ? 15 : 51, idx === 0 ? 23 : 65, idx === 0 ? 42 : 85);
        doc.text(lines, cx + padX, y + padY + 2.8);
        cx += colWidths[idx];
      });
      y += rowH;
    }
    y += 4;
  };

  const drawFlowBox = (
    x: number,
    by: number,
    w: number,
    h: number,
    title: string,
    subtitle: string,
    accent = false
  ) => {
    doc.setFillColor(accent ? 239 : 248, accent ? 246 : 250, accent ? 255 : 252);
    doc.setDrawColor(accent ? 29 : 148, accent ? 78 : 163, accent ? 216 : 184);
    doc.setLineWidth(accent ? 0.5 : 0.3);
    doc.roundedRect(x, by, w, h, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(accent ? 30 : 15, accent ? 58 : 23, accent ? 138 : 42);
    doc.text(title, x + w / 2, by + 5.2, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(71, 85, 105);
    const subLines = doc.splitTextToSize(subtitle, w - 5) as string[];
    doc.text(subLines, x + w / 2, by + 9.2, { align: 'center' });
  };

  const drawDownArrow = (x: number, y1: number, y2: number) => {
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.35);
    doc.line(x, y1, x, y2 - 1.2);
    doc.setFillColor(100, 116, 139);
    doc.triangle(x - 1.2, y2 - 2.2, x + 1.2, y2 - 2.2, x, y2, 'F');
  };

  const sp = pipeline.sparsity;
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  // ---- COVER / DOCUMENT HEADER ----
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 34, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text('CORPUSLAB  ·  TECHNICAL ARCHITECTURE & SYSTEM SPECIFICATION', margin, 11);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(255, 255, 255);
  doc.text('Text Feature Engineering Pipeline Documentation', margin, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `Active Corpus: ${reviews.length} Reviews  ·  Vocabulary: ${sp.cols} Terms  ·  Sparsity: ${sp.sparsityPct.toFixed(2)}%  ·  Generated ${new Date().toISOString().slice(0, 10)}`,
    margin,
    28
  );

  y = 43;

  // ---- SECTION 1: SYSTEM OVERVIEW ----
  drawSectionHeader('1', 'System Overview & Dual-Runtime Architecture');
  drawParagraph(
    'CorpusLab implements a complete real-world NLP Text Feature Engineering pipeline on e-commerce product reviews. To provide immediate visual experimentation alongside standard Python data-science deliverables, the system runs across two synchronized runtimes:'
  );
  drawParagraph(
    '1) Interactive Web Workbench (Browser Runtime): Written in TypeScript and React 19, executing text preprocessing, vocabulary creation, One Hot Encoding (OHE), Bag of Words (BoW), L2-normalized smooth TF-IDF, sparse matrix telemetry, and live Logistic Regression / Multinomial Naive Bayes training directly in the browser with sub-15 ms reactivity.'
  );
  drawParagraph(
    '2) Standalone Offline Python Runtime: Dynamically exported into a reproducible CLI driver (text_feature_pipeline.py), interactive Jupyter Notebook (.ipynb, nbformat 4.5), and BeautifulSoup review scraper using scikit-learn, scipy.sparse, pandas, numpy, nltk, and matplotlib.'
  );

  // ---- SECTION 2: LANGUAGES & TECHNOLOGY STACK ----
  drawSectionHeader('2', 'Programming Languages & Technology Stack');
  drawParagraph('A. Core Programming Stack (NLP Feature Engineering, ML Algorithms & Serialization)', 9.2, [15, 23, 42]);
  drawTable(
    ['Subsystem', 'Language', 'Libraries / Primitives', 'Core Responsibilities'],
    [
      [
        'In-Browser NLP Engine',
        'TypeScript (ES2022)',
        'Map<number, number>, Float64Array, RegExp',
        'Lowercase, punctuation stripping, tokenization, stopword filtering, irregular/suffix lemmatization, vocabulary indexing, OHE/BoW/TF-IDF vectors, cosine similarity, CSR memory math.',
      ],
      [
        'In-Browser ML Engine',
        'TypeScript (ES2022)',
        'Mulberry32 Seeded PRNG, L2 Gradient Descent',
        'Stratified train/test splitting, Logistic Regression (L2 binary cross-entropy), Multinomial Naive Bayes (Laplace alpha), accuracy/precision/recall/F1, confusion matrices, live inference.',
      ],
      [
        'Offline Python Pipeline',
        'Python 3.10+',
        'scikit-learn, scipy.sparse, pandas, numpy, nltk, bs4, matplotlib',
        'CLI driver (text_feature_pipeline.py), Jupyter Notebook (.ipynb), public HTML review scraping, CountVectorizer, TfidfVectorizer, csr_matrix sparsity analysis, spy plots.',
      ],
      [
        'Serialization & Export',
        'TypeScript / JSON / CSV',
        'RFC-4180 CSV parser, JSZip (DEFLATE), jsPDF',
        'CSV upload/export, dynamic .ipynb / .py / .md / .html / .pdf generation, and complete ZIP archiving (python_assignment/ + web_ui/).',
      ],
    ],
    [34, 28, 42, 74]
  );

  drawParagraph('B. User Interface Stack (Presentation, State & Scientific Visualization)', 9.2, [15, 23, 42]);
  drawTable(
    ['UI Layer', 'Language / Syntax', 'Framework / Tooling', 'Core Responsibilities'],
    [
      [
        'UI Components & State',
        'TypeScript JSX (.tsx)',
        'React 19 (useState, useMemo, useRef, useEffect)',
        'Single-page workbench shell (App.tsx) and 6 modular workflow views with instant reactive recomputation across Tasks 1–7.',
      ],
      [
        'Styling & Print Media',
        'CSS / Utility Classes',
        'Tailwind CSS + @media print',
        'Editorial-scientific light interface, responsive sidebar + 3-zone header, tabular numeric alignment (tabular-nums), print-ready PDF report.',
      ],
      [
        'Data Visualizations',
        'TypeScript + Graphics API',
        'HTML5 2D Canvas, Inline SVG, Lucide Icons',
        'Retina-scaled Matrix Sparsity Spy Plot (<canvas>), live IDF Weight Decay Curve (<svg>), split frequency bar charts, confusion grids.',
      ],
      [
        'Build & Local Bundler',
        'TypeScript / ESM',
        'Vite (Vite 6 + Pure-JS Tailwind v3 in ZIP)',
        'Fast local dev server (localhost:3000), production bundling, and Node 18+/Windows compatibility with zero native Rust binaries.',
      ],
    ],
    [34, 28, 42, 74]
  );

  // ---- SECTION 3: VECTOR ARCHITECTURE & DATA FLOW DIAGRAM ----
  doc.addPage();
  y = 18;
  drawSectionHeader('3', 'End-to-End Architecture & Data Flow Diagram');
  drawParagraph(
    'Every user interaction (uploading a CSV, adding a review, toggling preprocessing stages, or tuning model hyperparameters) flows deterministically through the pipeline stages below:'
  );

  const cx = pageW / 2;
  const mainBoxW = 136;
  const mainBoxX = cx - mainBoxW / 2;

  // Stage 1
  drawFlowBox(
    mainBoxX,
    y,
    mainBoxW,
    15,
    '1. Input Data Layer (src/data/reviewsDataset.ts)',
    `120 E-Commerce Product Reviews  ·  Custom CSV Upload (RFC-4180)  ·  Interactive Add Review Form`,
    false
  );
  drawDownArrow(cx, y + 15, y + 21);
  y += 21;

  // Stage 2
  drawFlowBox(
    mainBoxX,
    y,
    mainBoxW,
    15,
    '2. Task 1: Preprocessing Engine (src/engine/nlpPipeline.ts)',
    'Lowercase  ->  Punctuation Removal  ->  Tokenization  ->  Stopword Filter  ->  Lemmatization',
    false
  );
  drawDownArrow(cx, y + 15, y + 21);
  y += 21;

  // Stage 3
  drawFlowBox(
    mainBoxX,
    y,
    mainBoxW,
    15,
    '3. Task 2: Vocabulary & Smooth IDF Indexer',
    `Apply min_df & max_features  ·  Sort Alphabetically (0..V-1)  ·  Compute TF, DF, idf(t) = ln((1+N)/(1+df)) + 1`,
    false
  );
  drawDownArrow(cx, y + 15, y + 21);
  y += 21;

  // Stage 4 (Primary Feature Hub)
  drawFlowBox(
    mainBoxX,
    y,
    mainBoxW,
    16,
    `4. Task 3: Sparse Document-Term Matrices  —  Shape (${sp.rows}, ${sp.cols})`,
    'OHE: Binary {0,1}   |   BoW: CountVectorizer (Integer TF)   |   TF-IDF: Smooth IDF + Unit L2 Norm',
    true
  );

  // Branching connector lines to 3 downstream modules
  const branchTopY = y + 16;
  const branchMidY = branchTopY + 5;
  const branchEndY = branchTopY + 11;
  const colW = (contentW - 8) / 3;
  const colCenters = [margin + colW / 2, cx, pageW - margin - colW / 2];

  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.35);
  doc.line(cx, branchTopY, cx, branchMidY);
  doc.line(colCenters[0], branchMidY, colCenters[2], branchMidY);
  colCenters.forEach((bx) => drawDownArrow(bx, branchMidY, branchEndY));

  y = branchEndY;
  drawFlowBox(
    margin,
    y,
    colW,
    25,
    'Tasks 4–6: Analytics',
    'OHE/BoW/TF-IDF Table\nSVG IDF Decay Curve\nCanvas Spy Plot & RAM Sim\nCosine Similarity Lab',
    false
  );
  drawFlowBox(
    margin + colW + 4,
    y,
    colW,
    25,
    'Task 7: ML Benchmark',
    `Stratified ${benchmark.trainSize}/${benchmark.testSize} Split\nLogReg (L2) + BoW / TF-IDF\nMultinomial NB + BoW / TF-IDF\nLive Review Classifier`,
    true
  );
  drawFlowBox(
    margin + (colW + 4) * 2,
    y,
    colW,
    25,
    'Deliverables Exporter',
    'Jupyter Notebook (.ipynb)\nPython Driver & Scraper\nCSV + HTML/MD Reports\nTech Docs PDF + Full ZIP',
    false
  );
  y += 32;

  // ---- SECTION 4: UI COMPONENT EXECUTION FLOW ----
  drawSectionHeader('4', 'React UI Component & Reactive Execution Flow');
  drawParagraph(
    'State lives cleanly at the top level in src/App.tsx. Derived NLP features and ML benchmarks are memoized via React useMemo hooks so switching preprocessing flags updates all 6 views atomically without redundant recomputation:'
  );

  const uiTree = [
    'index.html (Google Fonts: Plus Jakarta Sans, DM Sans, IBM Plex Mono)',
    '  └── src/main.tsx (ReactDOM.createRoot mount)',
    '        └── src/App.tsx (3-Zone Top Bar + 256px Sidebar + Global Reactive State)',
    '              ├── pipeline  = useMemo(() => runFeaturePipeline(reviews, config))',
    '              ├── benchmark = useMemo(() => runSentimentBenchmark(reviews, pipeline, params))',
    '              └── Active Workspace View (src/components/):',
    '                    ├── DatasetView.tsx            — Searchable table, CSV upload, add review, scraper code',
    '                    ├── PreprocessingVocabView.tsx — Task 1 switches, live review trace, Task 2 vocab chart',
    '                    ├── FeatureMatricesView.tsx    — Task 3 OHE/BoW/TF-IDF slice, doc anatomy, Task 4 IDF SVG',
    '                    ├── SparsityAnalysisView.tsx   — Task 5 Canvas spy plot, RAM simulator, Task 6 cosine lab',
    '                    ├── SentimentUseCaseView.tsx   — Task 7 hyperparameters, 4-model benchmark, live inference',
    '                    └── DeliverablesReportView.tsx — One-click ZIP, PDF tech docs, printable 1–2 page report',
  ];

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  const treeH = uiTree.length * 4.2 + 5;
  ensureSpace(treeH + 4);
  doc.roundedRect(margin, y, contentW, treeH, 1.5, 1.5, 'FD');
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(30, 41, 59);
  uiTree.forEach((line, i) => {
    doc.text(line, margin + 3, y + 4.5 + i * 4.2);
  });
  y += treeH + 5;

  // ---- SECTION 5: MODULE ARCHITECTURE MAP ----
  drawSectionHeader('5', 'Module-by-Module Code Reference Map');
  drawTable(
    ['File Path', 'Language', 'Responsibility & Key Exports'],
    [
      ['src/data/reviewsDataset.ts', 'TypeScript', '120 labeled e-commerce product reviews (DEFAULT_REVIEWS), parseReviewsCSV, reviewsToCSV.'],
      ['src/engine/nlpPipeline.ts', 'TypeScript', 'preprocessText, lemmatizeToken, runFeaturePipeline (OHE/BoW/TF-IDF), compareSentencePair, formatBytes.'],
      ['src/engine/sentimentModels.ts', 'TypeScript', 'runSentimentBenchmark (Logistic Regression & Multinomial NB), predictCustomReview with token weights.'],
      ['src/engine/exporters.ts', 'TypeScript', 'Generates .ipynb, .py, scraper, .csv, console output, Markdown/HTML reports, README, and JSZip bundle.'],
      ['src/engine/technicalDocPdf.ts', 'TypeScript', 'Vector jsPDF generator producing this multi-page Technical Documentation PDF.'],
      ['src/engine/projectSourceBundle.ts', 'TypeScript', 'Vite import.meta.glob raw collector packaging web_ui/ files inside the downloadable ZIP.'],
      ['python_assignment/text_feature_pipeline.py', 'Python', 'Standalone CLI driver running Tasks 1–7 with scikit-learn, scipy.sparse, and pandas.'],
      ['python_assignment/*.ipynb', 'Python / JSON', 'Complete Jupyter Notebook with Markdown write-ups, runnable sklearn cells, and spy plot.'],
    ],
    [60, 24, 94]
  );

  // ---- SECTION 6: MATHEMATICAL FORMULATIONS & LIVE SNAPSHOT ----
  drawSectionHeader('6', 'Mathematical Formulations & Live Run Snapshot');
  drawParagraph(
    `1. Smooth IDF (sklearn default):  idf(t) = ln((1 + N) / (1 + df(t))) + 1\n` +
      `2. L2-Normalized TF-IDF:  w(d, t) = [tf(t, d) * idf(t)] / sqrt(sum_k (tf(k, d) * idf(k))^2)\n` +
      `3. Matrix Sparsity:  (1 - nnz / (N * V)) * 100%  =  ${sp.sparsityPct.toFixed(2)}%  (${sp.nonZeroCount.toLocaleString()} / ${sp.totalCells.toLocaleString()} non-zero)\n` +
      `4. Storage Footprint:  Dense float64 = ${formatBytes(sp.denseBytesFloat64)}  vs.  CSR Sparse = ${formatBytes(sp.csrBytes)} (${sp.memoryReductionRatio.toFixed(1)}x smaller)\n` +
      `5. Logistic Regression (L2):  p = sigmoid(w^T x + b),  grad = (1/n) sum (p_i - y_i) x_i + (1 / (C * n)) w\n` +
      `6. Multinomial Naive Bayes:  log P(c|x) = log P(c) + sum_j x_j * log((N_{c,j} + alpha) / (N_c + alpha * V))`,
    8.6,
    [30, 41, 59]
  );

  drawTable(
    ['Classifier', 'Feature Matrix', 'Accuracy', 'Precision', 'Recall', 'F1-Score'],
    [
      [
        'Logistic Regression',
        'BoW (CountVectorizer)',
        pct(benchmark.logRegBow.metrics.accuracy),
        pct(benchmark.logRegBow.metrics.precision),
        pct(benchmark.logRegBow.metrics.recall),
        pct(benchmark.logRegBow.metrics.f1),
      ],
      [
        'Logistic Regression',
        'TF-IDF (TfidfVectorizer)',
        pct(benchmark.logRegTfidf.metrics.accuracy),
        pct(benchmark.logRegTfidf.metrics.precision),
        pct(benchmark.logRegTfidf.metrics.recall),
        pct(benchmark.logRegTfidf.metrics.f1),
      ],
      [
        'Multinomial Naive Bayes',
        'BoW (CountVectorizer)',
        pct(benchmark.nbBow.metrics.accuracy),
        pct(benchmark.nbBow.metrics.precision),
        pct(benchmark.nbBow.metrics.recall),
        pct(benchmark.nbBow.metrics.f1),
      ],
      [
        'Multinomial Naive Bayes',
        'TF-IDF (TfidfVectorizer)',
        pct(benchmark.nbTfidf.metrics.accuracy),
        pct(benchmark.nbTfidf.metrics.precision),
        pct(benchmark.nbTfidf.metrics.recall),
        pct(benchmark.nbTfidf.metrics.f1),
      ],
    ],
    [46, 48, 21, 21, 21, 21]
  );

  // ---- SECTION 7: LOCAL EXECUTION COMMANDS ----
  drawSectionHeader('7', 'Local Execution Guide (Laptop Setup)');
  drawParagraph(
    'Python Driver & Notebook (Python 3.10+):\n' +
      '  cd python_assignment && pip install pandas numpy scipy scikit-learn matplotlib nltk beautifulsoup4 requests jupyter\n' +
      '  python text_feature_pipeline.py   (or: jupyter notebook text_feature_engineering_pipeline.ipynb)\n\n' +
      'React Web UI (Node.js 18+, Windows / macOS / Linux):\n' +
      '  cd web_ui && npm install && npm run dev   ->   Open http://localhost:3000',
    8.4,
    [30, 41, 59]
  );

  // ---- PAGE FOOTERS ----
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('CorpusLab · Text Feature Engineering Pipeline Technical Documentation', margin, pageH - 7.5);
    doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 7.5, { align: 'right' });
  }

  return doc;
}

export function buildTechnicalDocPdfBlob(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): Blob {
  const doc = buildTechnicalDocPdf(reviews, pipeline, benchmark);
  return doc.output('blob');
}

export function downloadTechnicalDocPdf(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): void {
  const doc = buildTechnicalDocPdf(reviews, pipeline, benchmark);
  doc.save('CorpusLab_Technical_Documentation.pdf');
}
