# CorpusLab — Technical Documentation & Architecture Specification

## 1. System Overview
**CorpusLab** is a dual-runtime NLP Text Feature Engineering workbench and submission suite built to analyze real-world e-commerce product reviews (120 reviews in the active dataset) and transform unstructured text into numerical feature matrices for machine learning.

The system operates across two synchronized runtimes:
1. **Interactive Web Workbench (Browser Runtime)**: Executes preprocessing, vocabulary indexing, One Hot Encoding (OHE), Bag of Words (BoW), L2-normalized TF-IDF, sparse matrix analysis, and live Logistic Regression / Multinomial Naive Bayes sentiment models instantaneously in-browser with zero backend latency.
2. **Standalone Python Pipeline (Offline / Notebook Runtime)**: Exports an equivalent, production-structured Python script (`text_feature_pipeline.py`), Jupyter Notebook (`text_feature_engineering_pipeline.ipynb`), and public review scraper (`scraper_product_reviews.py`) powered by `scikit-learn`, `scipy.sparse`, and `pandas`.

---

## 2. Languages & Technology Stack

### A. Core Programming (Algorithms, Data Processing & ML Engine)
| Layer | Language | Libraries / Primitives | Responsibility |
| :--- | :--- | :--- | :--- |
| **In-Browser NLP Engine** | **TypeScript (ES2022)** | Native `Map<number, number>`, `Float64Array`, RegExp | Text normalization, stopword removal, irregular + suffix lemmatization, vocabulary construction, OHE/BoW/TF-IDF sparse row vectors, cosine similarity, sparsity & CSR memory math. |
| **In-Browser ML Engine** | **TypeScript (ES2022)** | Seeded PRNG (Mulberry32), L2 Gradient Descent, Log-Space Naive Bayes | Stratified train/test splitting, binary Logistic Regression training, Multinomial Naive Bayes with Laplace smoothing, confusion matrices, F1/Precision/Recall, and real-time single-review inference. |
| **Offline Python Pipeline** | **Python 3.10+** | `scikit-learn`, `scipy.sparse`, `numpy`, `pandas`, `nltk`, `beautifulsoup4`, `matplotlib` | Reproducible CLI driver (`text_feature_pipeline.py`), interactive Jupyter Notebook (`.ipynb`), public review HTML scraping, CSR matrix analysis, and spy-plot visualizations. |
| **Dataset & Export Serialization** | **TypeScript / JSON / CSV** | RFC-4180 CSV parser/serializer, `JSZip` (DEFLATE) | Bi-directional CSV upload/export, nbformat 4.5 `.ipynb` generation, standalone HTML/Markdown report synthesis, and full ZIP packaging. |

### B. User Interface (Frontend Presentation & Visualization)
| Layer | Language / Syntax | Framework / API | Responsibility |
| :--- | :--- | :--- | :--- |
| **Component Architecture** | **TypeScript JSX (`.tsx`)** | **React 19** (functional components, `useState`, `useMemo`, `useRef`, `useEffect`) | Reactive single-page workspace; editing the dataset or toggling preprocessing flags recomputes all downstream matrices and models in <15 ms. |
| **Styling & Print Layout** | **CSS / Utility Classes** | **Tailwind CSS** + `@media print` CSS | Clean editorial-scientific light workbench, responsive sidebar + 3-zone top bar, tabular numeric alignment (`tabular-nums`), and clean PDF print formatting. |
| **Data Visualizations** | **TypeScript + DOM / Graphics** | **HTML5 2D Canvas API**, **Inline SVG**, **Lucide React** | High-DPI Matrix Sparsity Spy Plot (`<canvas>`), live IDF Weight Decay Curve (`<svg>`), horizontal frequency bars, and confusion matrices. |
| **Build Tooling** | **TypeScript / ESM** | **Vite** (Vite 8 in cloud sandbox; pure-JS Vite 6 + Tailwind v3 in local laptop ZIP) | Fast module bundling, `import.meta.glob` raw source bundling, and local `localhost:3000` dev server. |

---

## 3. End-to-End Architecture & Data Flow

```text
                        ┌──────────────────────────────────────────────┐
                        │           1. INPUT DATA LAYER                │
                        │  • Default 120 E-Commerce Product Reviews    │
                        │  • Custom CSV Upload (RFC-4180 Parser)       │
                        │  • Interactive "Add Review" Form             │
                        └──────────────────────┬───────────────────────┘
                                               │ ProductReview[]
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │        2. TASK 1: PREPROCESSING ENGINE       │
                        │        (src/engine/nlpPipeline.ts)           │
                        │  Lowercase -> Strip Punctuation -> Tokenize  │
                        │  -> Filter Stopwords -> Lemmatize Tokens     │
                        └──────────────────────┬───────────────────────┘
                                               │ PreprocessedDoc[]
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │     3. TASK 2: VOCABULARY & IDF INDEXER      │
                        │  • Filter by min_df & optional max_features  │
                        │  • Alphabetical index 0..V-1 (sklearn order) │
                        │  • Compute TF, DF, Smooth IDF                │
                        └──────────────────────┬───────────────────────┘
                                               │ Vocabulary (V = 929)
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │     4. TASK 3: SPARSE FEATURE MATRICES       │
                        │     Shape: (120, 929) · Map<colIdx, value>     │
                        │  [OHE: {0,1}]  [BoW: counts]  [TF-IDF: L2]   │
                        └──────┬───────────────┬───────────────┬───────┘
                               │               │               │
         ┌─────────────────────┘               │               └─────────────────────┐
         ▼                                     ▼                                     ▼
┌──────────────────────┐           ┌───────────────────────┐           ┌──────────────────────────┐
│  TASKS 4 & 5 & 6     │           │  TASK 7: ML BENCHMARK │           │  DELIVERABLES EXPORTER   │
│  ANALYTICS & PROOFS  │           │  (sentimentModels.ts) │           │  (src/engine/exporters)  │
│                      │           │                       │           │                          │
│ • OHE/BoW/TF-IDF Tbl │           │ Stratified Split      │           │ • .ipynb (nbformat 4.5)  │
│ • SVG IDF Decay Plot │           │ (96 train / 24 test)    │           │ • text_feature_pipeline  │
│ • Canvas Spy Plot    │           │   ├── LogReg + BoW    │           │ • scraper script (.py)   │
│ • CSR vs Dense RAM   │           │   ├── LogReg + TF-IDF │           │ • reviews dataset (.csv) │
│ • Cosine Sim Lab     │           │   ├── NB + BoW        │           │ • Report (.md & .html)   │
│                      │           │   └── NB + TF-IDF     │           │ • TECHNICAL_DOC (.md)    │
│                      │           │ + Live Review Tester  │           │ • Full ZIP (JSZip)       │
└──────────────────────┘           └───────────────────────┘           └──────────────────────────┘
```

---

## 4. UI Component & Execution Flow

```text
index.html (Loads Plus Jakarta Sans, DM Sans, IBM Plex Mono)
  └── src/main.tsx (ReactDOM createRoot mount)
        └── src/App.tsx (Global State Owner & Reactive Orchestrator)
              ├── State: reviews[], config (PipelineConfig), modelParams (testRatio, C, alpha)
              ├── Memoized Compute:
              │     pipeline  = useMemo(() => runFeaturePipeline(reviews, config))
              │     benchmark = useMemo(() => runSentimentBenchmark(reviews, pipeline, ...))
              └── Routed Workspace Views (src/components/):
                    ├── DatasetView.tsx            -> Corpus table, search/filter, CSV upload, scraper preview
                    ├── PreprocessingVocabView.tsx -> Task 1 toggles, live doc trace, Task 2 frequency chart
                    ├── FeatureMatricesView.tsx    -> Task 3 matrix slice, single-doc anatomy, Task 4 IDF curve
                    ├── SparsityAnalysisView.tsx   -> Task 5 Canvas spy plot, RAM simulator, Task 6 semantic lab
                    ├── SentimentUseCaseView.tsx   -> Task 7 hyperparameters, 4-model benchmark, live inference
                    └── DeliverablesReportView.tsx -> One-click ZIP, individual downloads, report & tech docs
```

---

## 5. Module Reference Map

| File Path | Language | Core Responsibility |
| :--- | :--- | :--- |
| `src/data/reviewsDataset.ts` | TypeScript | 120 labeled e-commerce product reviews + RFC-4180 CSV parser (`parseReviewsCSV`) and serializer (`reviewsToCSV`). |
| `src/engine/nlpPipeline.ts` | TypeScript | Preprocessing stages, English stopwords, lemmatizer, vocabulary builder, OHE/BoW/TF-IDF vectorizers, sparsity calculator, and sentence-pair cosine similarity. |
| `src/engine/sentimentModels.ts` | TypeScript | Deterministic stratified splitter, L2-regularized Logistic Regression, Multinomial Naive Bayes, metrics/confusion matrix evaluator, and token attribution predictor. |
| `src/engine/exporters.ts` | TypeScript | Dynamic generators for `.ipynb`, `.py`, scraper script, `.csv`, console summary, Markdown/HTML reports, technical docs, and `JSZip` archiver. |
| `src/engine/projectSourceBundle.ts` | TypeScript | Build-time raw source collector (`import.meta.glob`) enabling self-contained `web_ui/` ZIP exports. |
| `python_assignment/text_feature_pipeline.py` | Python | Command-line driver script mirroring Tasks 1–7 with `scikit-learn` and `scipy.sparse`. |
| `python_assignment/text_feature_engineering_pipeline.ipynb` | Python / JSON | Interactive Jupyter Notebook with Markdown write-ups, code cells, and `matplotlib` spy plot. |
| `python_assignment/scraper_product_reviews.py` | Python | Clean BeautifulSoup scraping template with polite request throttling and public-field extraction. |

---

## 6. Key Mathematical Formulations Implemented

1. **Smooth Inverse Document Frequency (matching `sklearn.feature_extraction.text.TfidfVectorizer`)**:
   $$\text{idf}(t) = \ln\left(\frac{1 + N}{1 + \text{df}(t)}\right) + 1$$
2. **L2-Normalized TF-IDF Vector**:
   $$w_{d,t} = \frac{\text{tf}(t, d) \cdot \text{idf}(t)}{\sqrt{\sum_{k \in d} (\text{tf}(k, d) \cdot \text{idf}(k))^2}}$$
3. **Matrix Sparsity & CSR Memory Footprint**:
   - $\text{Sparsity} = \left(1 - \frac{\text{nnz}}{N \times V}\right) \times 100\%$ (currently **98.23%**)
   - Dense `float64`: $8 \cdot N \cdot V$ bytes vs. CSR Sparse: $8 \cdot \text{nnz} + 4 \cdot \text{nnz} + 4 \cdot (N + 1)$ bytes
4. **Logistic Regression (L2-Regularized Binary Cross-Entropy)**:
   $$\hat{y} = \sigma(\mathbf{w}^\top \mathbf{x} + b), \quad \nabla_{\mathbf{w}} \mathcal{L} = \frac{1}{n}\sum_{i=1}^{n}(\hat{y}_i - y_i)\mathbf{x}_i + \frac{1}{C \cdot n}\mathbf{w}$$
5. **Multinomial Naive Bayes (Laplace Smoothing $\alpha$)**:
   $$\log P(c \mid \mathbf{x}) \propto \log P(c) + \sum_{j=1}^{V} x_j \log \frac{N_{c,j} + \alpha}{N_c + \alpha V}$$
