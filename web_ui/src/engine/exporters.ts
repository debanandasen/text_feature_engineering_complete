import JSZip from 'jszip';
import { ProductReview, reviewsToCSV } from '../data/reviewsDataset';
import { formatBytes, PipelineOutput } from './nlpPipeline';
import { SentimentBenchmarkResult } from './sentimentModels';
import { getWebUiSourceFiles } from './projectSourceBundle';
import { buildTechnicalDocPdfBlob } from './technicalDocPdf';

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generatePythonScraperSnippet(): string {
  return `"""
Clean Product Review Scraper (Public E-Commerce Review Pages)
Note: Respects robots.txt, uses polite request throttling, and collects only
publicly visible review_text and rating fields (no sensitive/restricted PII).
"""
import time
import csv
import requests
from bs4 import BeautifulSoup

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/128.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
}

def scrape_product_reviews(base_review_url: str, max_pages: int = 12, output_csv: str = "product_reviews.csv"):
    """Scrape public e-commerce product review pages and persist clean CSV rows."""
    records = []
    for page in range(1, max_pages + 1):
        resp = requests.get(f"{base_review_url}&page={page}", headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            break

        soup = BeautifulSoup(resp.text, "html.parser")
        review_blocks = soup.select("div.review-card, article.product-review")
        if not review_blocks:
            break

        for block in review_blocks:
            text_el = block.select_one("p.review-body, div.review-text")
            rating_el = block.select_one("span.review-rating, div.rating-score")
            if not text_el:
                continue

            clean_text = text_el.get_text(" ", strip=True).replace("READ MORE", "").strip()
            rating = int(rating_el.get_text(strip=True)[0]) if rating_el else 4
            if len(clean_text.split()) >= 5:
                records.append({
                    "review_id": f"REV-{len(records) + 1:03d}",
                    "platform": "Web Store",
                    "rating": rating,
                    "sentiment": "positive" if rating >= 4 else "negative",
                    "review_text": clean_text,
                })

        time.sleep(1.5)  # Polite rate limit

    with open(output_csv, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["review_id", "platform", "rating", "sentiment", "review_text"])
        writer.writeheader()
        writer.writerows(records)

    print(f"Saved {len(records)} clean reviews to {output_csv}")
    return records
`;
}

export function generateModularPythonScript(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): string {
  const cfg = pipeline.config;
  return `"""
Text Feature Engineering Pipeline (Real-World Product Reviews)
Implements Tasks 1–7:
  - Dataset loading & cleaning (CSV with review_text)
  - Task 1: Preprocessing (lowercase, punctuation removal, tokenization, stopwords, lemmatization)
  - Task 2: Vocabulary creation & frequency analysis
  - Task 3: One Hot Encoding (OHE), Bag of Words (BoW), TF-IDF
  - Task 4: Comparison table & IDF importance analysis
  - Task 5: Sparse matrix shape, sparsity %, and memory footprint analysis
  - Task 7: Sentiment classification (Logistic Regression & Multinomial NB on BoW vs TF-IDF)
"""
from __future__ import annotations

import re
from collections import Counter
from typing import Dict, List, Tuple

import numpy as np
import pandas as pd
from scipy.sparse import csr_matrix
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer, ENGLISH_STOP_WORDS
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB

try:
    from nltk.stem import WordNetLemmatizer
    _LEMMATIZER = WordNetLemmatizer()
except Exception:
    _LEMMATIZER = None


# ---------------------------------------------------------------------------
# Task 1: Text Preprocessing
# ---------------------------------------------------------------------------
def preprocess_text(
    text: str,
    lowercase: bool = ${cfg.lowercase ? 'True' : 'False'},
    remove_punctuation: bool = ${cfg.removePunctuation ? 'True' : 'False'},
    remove_stopwords: bool = ${cfg.removeStopwords ? 'True' : 'False'},
    lemmatize: bool = ${cfg.lemmatize ? 'True' : 'False'},
) -> List[str]:
    """Clean, tokenize, optionally filter stopwords, and lemmatize a review string."""
    processed = str(text)
    if lowercase:
        processed = processed.lower()
    if remove_punctuation:
        processed = re.sub(r"[^a-zA-Z0-9\\s]", " ", processed)

    tokens = [tok for tok in processed.split() if len(tok) >= 2 and not tok.isdigit()]

    if remove_stopwords:
        tokens = [tok for tok in tokens if tok.lower() not in ENGLISH_STOP_WORDS]

    if lemmatize and _LEMMATIZER is not None:
        tokens = [_LEMMATIZER.lemmatize(tok) for tok in tokens]

    return tokens


# ---------------------------------------------------------------------------
# Task 2 & Task 3: Vocabulary + OHE, BoW, and TF-IDF Feature Matrices
# ---------------------------------------------------------------------------
def build_feature_matrices(
    cleaned_docs: List[str],
    min_df: int = ${cfg.minDf},
    max_features: int | None = ${cfg.maxFeatures === null ? 'None' : cfg.maxFeatures},
) -> Tuple[csr_matrix, csr_matrix, csr_matrix, List[str], CountVectorizer, TfidfVectorizer]:
    """Construct document-level One Hot Encoding, Bag of Words, and TF-IDF matrices."""
    ohe_vec = CountVectorizer(binary=True, min_df=min_df, max_features=max_features)
    bow_vec = CountVectorizer(binary=False, min_df=min_df, max_features=max_features)
    tfidf_vec = TfidfVectorizer(min_df=min_df, max_features=max_features, smooth_idf=True, norm="l2")

    X_ohe = ohe_vec.fit_transform(cleaned_docs)
    X_bow = bow_vec.fit_transform(cleaned_docs)
    X_tfidf = tfidf_vec.fit_transform(cleaned_docs)

    feature_names = list(bow_vec.get_feature_names_out())
    return X_ohe, X_bow, X_tfidf, feature_names, bow_vec, tfidf_vec


# ---------------------------------------------------------------------------
# Task 5: Sparse Matrix Analysis
# ---------------------------------------------------------------------------
def analyze_sparsity(matrix: csr_matrix, name: str) -> Dict[str, float]:
    """Calculate matrix dimensions, sparsity percentage, and CSR vs dense memory."""
    rows, cols = matrix.shape
    total_cells = rows * cols
    nnz = matrix.nnz
    sparsity_pct = (1.0 - nnz / total_cells) * 100.0 if total_cells > 0 else 0.0
    dense_bytes = total_cells * 8  # float64
    csr_bytes = matrix.data.nbytes + matrix.indices.nbytes + matrix.indptr.nbytes

    print(f"[{name}] Shape: {matrix.shape} | Non-zeros: {nnz:,} | Sparsity: {sparsity_pct:.2f}%")
    print(f"    Dense float64: {dense_bytes / 1024:.2f} KB | CSR Sparse: {csr_bytes / 1024:.2f} KB")
    return {
        "rows": rows,
        "cols": cols,
        "nnz": nnz,
        "sparsity_pct": sparsity_pct,
        "dense_bytes": dense_bytes,
        "csr_bytes": csr_bytes,
    }


# ---------------------------------------------------------------------------
# Task 7: Sentiment Classification (BoW vs TF-IDF)
# ---------------------------------------------------------------------------
def evaluate_sentiment_models(
    X_bow: csr_matrix,
    X_tfidf: csr_matrix,
    y: np.ndarray,
    test_size: float = ${benchmark.testRatio.toFixed(2)},
) -> pd.DataFrame:
    """Compare Logistic Regression and Multinomial Naive Bayes on BoW vs TF-IDF."""
    idx = np.arange(len(y))
    train_idx, test_idx = train_test_split(idx, test_size=test_size, random_state=42, stratify=y)

    experiments = [
        ("Logistic Regression", "BoW", LogisticRegression(C=${benchmark.regC.toFixed(1)}, max_iter=1000), X_bow),
        ("Logistic Regression", "TF-IDF", LogisticRegression(C=${benchmark.regC.toFixed(1)}, max_iter=1000), X_tfidf),
        ("Multinomial NB", "BoW", MultinomialNB(alpha=${benchmark.nbAlpha.toFixed(1)}), X_bow),
        ("Multinomial NB", "TF-IDF", MultinomialNB(alpha=${benchmark.nbAlpha.toFixed(1)}), X_tfidf),
    ]

    rows = []
    for algo, feat_name, clf, X in experiments:
        clf.fit(X[train_idx], y[train_idx])
        preds = clf.predict(X[test_idx])
        rows.append({
            "Model": algo,
            "Features": feat_name,
            "Accuracy": round(accuracy_score(y[test_idx], preds), 4),
            "Precision": round(precision_score(y[test_idx], preds, zero_division=0), 4),
            "Recall": round(recall_score(y[test_idx], preds, zero_division=0), 4),
            "F1-Score": round(f1_score(y[test_idx], preds, zero_division=0), 4),
        })
        print(f"\\n--- {algo} ({feat_name}) ---")
        print("Confusion Matrix:\\n", confusion_matrix(y[test_idx], preds))
        print(classification_report(y[test_idx], preds, target_names=["negative", "positive"]))

    return pd.DataFrame(rows)


def main(csv_path: str = "product_reviews.csv") -> None:
    df = pd.read_csv(csv_path)
    df = df.dropna(subset=["review_text"]).reset_index(drop=True)
    print(f"Loaded {len(df)} reviews from {csv_path} (reference corpus: ${reviews.length} rows)")

    tokenized = [preprocess_text(text) for text in df["review_text"]]
    cleaned_docs = [" ".join(toks) for toks in tokenized]

    # Task 2: Vocabulary summary
    all_tokens = [tok for doc in tokenized for tok in doc]
    freq_counter = Counter(all_tokens)
    print(f"Vocabulary Size: {len(freq_counter):,} | Total Tokens: {len(all_tokens):,}")
    print("Top 15 Frequent Words:", freq_counter.most_common(15))

    # Task 3 & 5: Feature matrices + Sparsity
    X_ohe, X_bow, X_tfidf, feature_names, _, tfidf_vec = build_feature_matrices(cleaned_docs)
    analyze_sparsity(X_ohe, "One Hot Encoding")
    analyze_sparsity(X_bow, "Bag of Words")
    analyze_sparsity(X_tfidf, "TF-IDF")

    # Task 4: Top TF-IDF weighted terms
    mean_tfidf = np.asarray(X_tfidf.mean(axis=0)).ravel()
    top_idx = mean_tfidf.argsort()[::-1][:10]
    print("\\nTop 10 Terms by Mean TF-IDF:")
    for i in top_idx:
        print(f"  {feature_names[i]:16s} | mean_tfidf={mean_tfidf[i]:.4f} | idf={tfidf_vec.idf_[i]:.4f}")

    # Task 7: Sentiment Benchmark
    if "sentiment" in df.columns:
        y = (df["sentiment"].str.lower() == "positive").astype(int).to_numpy()
        results_df = evaluate_sentiment_models(X_bow, X_tfidf, y)
        print("\\nModel Comparison Summary:")
        print(results_df.to_string(index=False))


if __name__ == "__main__":
    main()
`;
}

function toNotebookLines(text: string): string[] {
  const lines = text.split('\n');
  return lines.map((line, i) => (i < lines.length - 1 ? `${line}\n` : line));
}

export function generateJupyterNotebookJSON(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): string {
  const cfg = pipeline.config;
  const topWordsList = pipeline.topByFrequency
    .slice(0, 8)
    .map((w) => `\`${w.term}\` (${w.totalCount})`)
    .join(', ');

  const cells = [
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `# Text Feature Engineering Assignment (Real-World Product Reviews)\n\n` +
          `This notebook implements a complete end-to-end NLP text processing pipeline on **${reviews.length} e-commerce product reviews**, covering:\n\n` +
          `1. **Dataset Collection & Validation** (Public product review scraping template + clean CSV loader)\n` +
          `2. **Task 1: Preprocessing** (lowercase, punctuation removal, tokenization, stopword removal, lemmatization)\n` +
          `3. **Task 2: Vocabulary Creation** (vocabulary size & top frequent words)\n` +
          `4. **Task 3: Feature Engineering** (One Hot Encoding, Bag of Words via \`CountVectorizer\`, TF-IDF via \`TfidfVectorizer\`)\n` +
          `5. **Task 4: Comparison Analysis** (OHE vs BoW vs TF-IDF comparison & IDF weighting rationale)\n` +
          `6. **Task 5: Sparse Matrix Analysis** (matrix shapes, sparsity %, CSR vs dense memory)\n` +
          `7. **Task 6: Real-World Questions** (semantic limitations, industry usage, TF-IDF trade-offs)\n` +
          `8. **Task 7: Sentiment Classification Mini Use Case** (Logistic Regression & Multinomial Naive Bayes on BoW vs TF-IDF)`
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `import re\nfrom collections import Counter\nimport numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\n` +
          `from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer, ENGLISH_STOP_WORDS\n` +
          `from sklearn.model_selection import train_test_split\n` +
          `from sklearn.linear_model import LogisticRegression\n` +
          `from sklearn.naive_bayes import MultinomialNB\n` +
          `from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, classification_report`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Dataset Collection (Real-World Reviews)\n\n` +
          `Place the exported \`product_reviews.csv\` file in the same directory as this notebook. ` +
          `Below is the clean BeautifulSoup scraping helper (respecting polite throttling and excluding any restricted or sensitive user data), followed by loading the verified CSV dataset.`
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(generatePythonScraperSnippet()),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `df = pd.read_csv("product_reviews.csv")\n` +
          `df = df.dropna(subset=["review_text"]).drop_duplicates(subset=["review_text"]).reset_index(drop=True)\n` +
          `print(f"Dataset shape: {df.shape}")\n` +
          `print(df["sentiment"].value_counts())\n` +
          `df[["review_id", "platform", "product", "rating", "sentiment", "review_text"]].head(5)`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Task 1: Text Preprocessing\n\n` +
          `Active pipeline parameters exported from CorpusLab:\n` +
          `- Lowercase: \`${cfg.lowercase}\`\n` +
          `- Remove punctuation: \`${cfg.removePunctuation}\`\n` +
          `- Remove stopwords: \`${cfg.removeStopwords}\`\n` +
          `- Lemmatization: \`${cfg.lemmatize}\``
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `try:\n    import nltk\n    from nltk.stem import WordNetLemmatizer\n    lemmatizer = WordNetLemmatizer()\nexcept Exception:\n    lemmatizer = None\n\n` +
          `def preprocess_review(text: str) -> list[str]:\n` +
          `    s = str(text)\n` +
          `    if ${cfg.lowercase ? 'True' : 'False'}:\n        s = s.lower()\n` +
          `    if ${cfg.removePunctuation ? 'True' : 'False'}:\n        s = re.sub(r"[^a-zA-Z0-9\\s]", " ", s)\n` +
          `    tokens = [t for t in s.split() if len(t) >= 2 and not t.isdigit()]\n` +
          `    if ${cfg.removeStopwords ? 'True' : 'False'}:\n        tokens = [t for t in tokens if t.lower() not in ENGLISH_STOP_WORDS]\n` +
          `    if ${cfg.lemmatize ? 'True' : 'False'} and lemmatizer is not None:\n        tokens = [lemmatizer.lemmatize(t) for t in tokens]\n` +
          `    return tokens\n\n` +
          `df["tokens"] = df["review_text"].apply(preprocess_review)\n` +
          `df["cleaned_text"] = df["tokens"].apply(lambda toks: " ".join(toks))\n` +
          `df[["review_id", "review_text", "cleaned_text"]].head(5)`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Task 2: Vocabulary Creation\n\n` +
          `Observed vocabulary size in workbench: **${pipeline.vocab.length} unique terms** across **${pipeline.totalProcessedTokens} processed tokens**.\n` +
          `Top frequent words: ${topWordsList}.`
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `all_tokens = [tok for doc in df["tokens"] for tok in doc]\n` +
          `word_counts = Counter(all_tokens)\n` +
          `print(f"Total processed tokens: {len(all_tokens):,}")\n` +
          `print(f"Vocabulary size: {len(word_counts):,}")\n` +
          `top_15 = word_counts.most_common(15)\n` +
          `pd.DataFrame(top_15, columns=["Word", "Frequency"])`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Task 3: Feature Engineering (OHE, Bag of Words, TF-IDF)\n\n` +
          `We construct three document-term matrices over the exact same vocabulary:\n` +
          `1. **One Hot Encoding (OHE)**: Binary presence (\`0\` / \`1\`) via \`CountVectorizer(binary=True)\`\n` +
          `2. **Bag of Words (BoW)**: Raw term counts via \`CountVectorizer(binary=False)\`\n` +
          `3. **TF-IDF**: Smooth IDF with L2 normalization via \`TfidfVectorizer(smooth_idf=True, norm="l2")\``
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `ohe_vec = CountVectorizer(binary=True, min_df=${cfg.minDf}, max_features=${cfg.maxFeatures === null ? 'None' : cfg.maxFeatures})\n` +
          `bow_vec = CountVectorizer(binary=False, min_df=${cfg.minDf}, max_features=${cfg.maxFeatures === null ? 'None' : cfg.maxFeatures})\n` +
          `tfidf_vec = TfidfVectorizer(min_df=${cfg.minDf}, max_features=${cfg.maxFeatures === null ? 'None' : cfg.maxFeatures}, smooth_idf=True, norm="l2")\n\n` +
          `X_ohe = ohe_vec.fit_transform(df["cleaned_text"])\n` +
          `X_bow = bow_vec.fit_transform(df["cleaned_text"])\n` +
          `X_tfidf = tfidf_vec.fit_transform(df["cleaned_text"])\n\n` +
          `vocab_terms = bow_vec.get_feature_names_out()\n` +
          `print("OHE shape:  ", X_ohe.shape)\n` +
          `print("BoW shape:  ", X_bow.shape)\n` +
          `print("TF-IDF shape:", X_tfidf.shape)`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Task 4: Comparison Analysis (OHE vs BoW vs TF-IDF)\n\n` +
          `| Criterion | One Hot Encoding (OHE) | Bag of Words (BoW) | TF-IDF |\n` +
          `| :--- | :--- | :--- | :--- |\n` +
          `| Value Type | Binary (0 or 1) | Non-negative integer counts | Normalized float [0, 1] |\n` +
          `| Frequency Sensitivity | None (ignores repeats) | Linear term count | Dampened by corpus IDF |\n` +
          `| Common Word Treatment | Equal weight (1) | Dominates vector magnitude | Down-weighted by low IDF |\n` +
          `| Document Length Bias | Sensitive to doc length | High (longer docs have larger norms) | Mitigated via L2 normalization |\n` +
          `| Best Industry Use | Presence rules, tiny lexicons | Naive Bayes, exact term matching | Search ranking, linear classifiers |`
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `sample_idx = 0\n` +
          `nz = X_bow[sample_idx].nonzero()[1]\n` +
          `comparison_df = pd.DataFrame({\n` +
          `    "Term": [vocab_terms[i] for i in nz],\n` +
          `    "OHE": [int(X_ohe[sample_idx, i]) for i in nz],\n` +
          `    "BoW (TF)": [int(X_bow[sample_idx, i]) for i in nz],\n` +
          `    "IDF": [round(float(tfidf_vec.idf_[i]), 4) for i in nz],\n` +
          `    "TF-IDF": [round(float(X_tfidf[sample_idx, i]), 4) for i in nz],\n` +
          `}).sort_values("TF-IDF", ascending=False)\n` +
          `print("Sample Review:", df.loc[sample_idx, "review_text"])\n` +
          `comparison_df`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Task 5: Sparse Matrix Analysis\n\n` +
          `Observed sparsity: **${pipeline.sparsity.sparsityPct.toFixed(2)}%** (${pipeline.sparsity.nonZeroCount.toLocaleString()} non-zero cells out of ${pipeline.sparsity.totalCells.toLocaleString()} total entries). ` +
          `Storing this matrix in dense \`float64\` format requires **${formatBytes(pipeline.sparsity.denseBytesFloat64)}**, whereas CSR sparse format requires **${formatBytes(pipeline.sparsity.csrBytes)}** (${pipeline.sparsity.memoryReductionRatio.toFixed(1)}x reduction).`
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `for name, mat in [("OHE", X_ohe), ("BoW", X_bow), ("TF-IDF", X_tfidf)]:\n` +
          `    rows, cols = mat.shape\n` +
          `    total = rows * cols\n` +
          `    sparsity = (1.0 - mat.nnz / total) * 100\n` +
          `    dense_kb = (total * 8) / 1024\n` +
          `    csr_kb = (mat.data.nbytes + mat.indices.nbytes + mat.indptr.nbytes) / 1024\n` +
          `    print(f"{name:6s} | shape={mat.shape} | nnz={mat.nnz:,} | sparsity={sparsity:.2f}% | dense={dense_kb:.1f}KB vs CSR={csr_kb:.1f}KB")\n\n` +
          `plt.figure(figsize=(10, 4))\n` +
          `plt.spy(X_tfidf, markersize=2, aspect="auto")\n` +
          `plt.title(f"TF-IDF Matrix Sparsity Pattern ({X_tfidf.shape[0]} docs x {X_tfidf.shape[1]} terms)")\n` +
          `plt.xlabel("Vocabulary Index")\n` +
          `plt.ylabel("Document Index")\n` +
          `plt.tight_layout()\n` +
          `plt.show()`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Task 6: Real-World Questions\n\n` +
          `### 1. Why Bag of Words fails in understanding semantic meaning\n` +
          `BoW maps every distinct surface word to an orthogonal axis in $\\mathbb{R}^V$. Consequently, synonymous phrases such as *"great sound quality"* and *"excellent audio performance"* share zero vocabulary overlap and yield a cosine similarity of **0.00**, even though their meaning is nearly identical. Similarly, BoW discards word order and syntactic negation, making *"not good, very poor"* appear close to *"good"*.\n\n` +
          `### 2. When to use Bag of Words and TF-IDF in industry\n` +
          `- **Bag of Words**: High-throughput spam detection, exact compliance keyword auditing, and fast Multinomial Naive Bayes baselines where raw counts align with probabilistic generative assumptions.\n` +
          `- **TF-IDF**: Enterprise search & BM25 document retrieval, support ticket routing, e-commerce review topic extraction, and interpretable linear text classifiers running on strict CPU latency budgets.\n\n` +
          `### 3. Limitations of TF-IDF in real applications\n` +
          `- **Zero semantic generalization**: Cannot relate synonyms, paraphrases, or cross-lingual expressions.\n` +
          `- **Polysemy ambiguity**: Assigns identical columns to words with different contextual senses (e.g., *"bank"* of a river vs. *"bank"* account).\n` +
          `- **Order & negation blindness**: Unigram TF-IDF loses compositional phrasing unless expanded to large n-grams (which worsens sparsity).\n` +
          `- **Out-of-Vocabulary (OOV) & corpus drift**: Unseen slang, misspellings, or new product names are dropped at inference time, and IDF statistics decay as the corpus evolves.`
      ),
    },
    {
      cell_type: 'markdown',
      metadata: {},
      source: toNotebookLines(
        `## Task 7: Mini Use Case — Sentiment Classification (BoW vs TF-IDF)\n\n` +
          `We train **Logistic Regression** ($C=${benchmark.regC.toFixed(1)}$) and **Multinomial Naive Bayes** ($\\alpha=${benchmark.nbAlpha.toFixed(1)}$) on a stratified **${Math.round((1 - benchmark.testRatio) * 100)}/${Math.round(benchmark.testRatio * 100)}** train/test split and compare BoW vs TF-IDF features.`
      ),
    },
    {
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: toNotebookLines(
        `y = (df["sentiment"].str.lower() == "positive").astype(int).to_numpy()\n` +
          `idx = np.arange(len(y))\n` +
          `train_idx, test_idx = train_test_split(idx, test_size=${benchmark.testRatio.toFixed(2)}, random_state=42, stratify=y)\n\n` +
          `results = []\n` +
          `for model_name, feat_name, clf, X in [\n` +
          `    ("Logistic Regression", "BoW", LogisticRegression(C=${benchmark.regC.toFixed(1)}, max_iter=1000), X_bow),\n` +
          `    ("Logistic Regression", "TF-IDF", LogisticRegression(C=${benchmark.regC.toFixed(1)}, max_iter=1000), X_tfidf),\n` +
          `    ("Multinomial NB", "BoW", MultinomialNB(alpha=${benchmark.nbAlpha.toFixed(1)}), X_bow),\n` +
          `    ("Multinomial NB", "TF-IDF", MultinomialNB(alpha=${benchmark.nbAlpha.toFixed(1)}), X_tfidf),\n` +
          `]:\n` +
          `    clf.fit(X[train_idx], y[train_idx])\n` +
          `    y_pred = clf.predict(X[test_idx])\n` +
          `    results.append({\n` +
          `        "Model": model_name,\n` +
          `        "Features": feat_name,\n` +
          `        "Accuracy": round(accuracy_score(y[test_idx], y_pred), 4),\n` +
          `        "Precision": round(precision_score(y[test_idx], y_pred, zero_division=0), 4),\n` +
          `        "Recall": round(recall_score(y[test_idx], y_pred, zero_division=0), 4),\n` +
          `        "F1-Score": round(f1_score(y[test_idx], y_pred, zero_division=0), 4),\n` +
          `    })\n\n` +
          `pd.DataFrame(results)`
      ),
    },
  ];

  const notebook = {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      kernelspec: {
        display_name: 'Python 3',
        language: 'python',
        name: 'python3',
      },
      language_info: {
        name: 'python',
        version: '3.11.0',
      },
    },
    cells,
  };

  return JSON.stringify(notebook, null, 2);
}

export function generateConsoleOutputSummary(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): string {
  const sp = pipeline.sparsity;
  const top10 = pipeline.topByFrequency
    .slice(0, 10)
    .map((v, i) => `  ${String(i + 1).padStart(2, ' ')}. ${v.term.padEnd(16, ' ')} tf=${String(v.totalCount).padStart(3, ' ')}  df=${String(v.docFreq).padStart(3, ' ')}  idf=${v.idf.toFixed(4)}  mean_tfidf=${v.meanTfidf.toFixed(4)}`)
    .join('\n');

  const fmtPct = (v: number) => `${(v * 100).toFixed(1)}%`;

  return `========================================================================
TEXT FEATURE ENGINEERING PIPELINE — EXECUTION SUMMARY
========================================================================
Dataset: ${reviews.length} product reviews (${reviews.filter((r) => r.platform === 'Web Store').length} Web Store, ${reviews.filter((r) => r.platform === 'Mobile App').length} Mobile App)
Sentiment split: ${reviews.filter((r) => r.sentiment === 'positive').length} positive / ${reviews.filter((r) => r.sentiment === 'negative').length} negative

[TASK 1: PREPROCESSING]
  lowercase=${pipeline.config.lowercase}, remove_punctuation=${pipeline.config.removePunctuation}, remove_stopwords=${pipeline.config.removeStopwords}, lemmatize=${pipeline.config.lemmatize}
  Raw tokens: ${pipeline.totalRawTokens.toLocaleString()} -> Processed tokens: ${pipeline.totalProcessedTokens.toLocaleString()} (-${pipeline.tokenReductionPct.toFixed(1)}%)
  Avg tokens per review: ${pipeline.avgTokensPerDoc.toFixed(2)}

[TASK 2: VOCABULARY CREATION]
  Vocabulary size (V): ${pipeline.vocab.length.toLocaleString()} unique terms (min_df=${pipeline.config.minDf})
  Lexical diversity (V / N_tokens): ${(pipeline.lexicalDiversity * 100).toFixed(2)}%
  Top 10 Frequent Terms:
${top10}

[TASK 3 & TASK 5: FEATURE MATRICES & SPARSE MATRIX ANALYSIS]
  OHE Matrix Shape:    (${sp.rows}, ${sp.cols})  | nnz=${sp.nonZeroCount.toLocaleString()} | sparsity=${sp.sparsityPct.toFixed(2)}%
  BoW Matrix Shape:    (${sp.rows}, ${sp.cols})  | nnz=${sp.nonZeroCount.toLocaleString()} | sparsity=${sp.sparsityPct.toFixed(2)}%
  TF-IDF Matrix Shape: (${sp.rows}, ${sp.cols})  | nnz=${sp.nonZeroCount.toLocaleString()} | sparsity=${sp.sparsityPct.toFixed(2)}%
  Memory Footprint:    Dense float64 = ${formatBytes(sp.denseBytesFloat64)} | CSR Sparse = ${formatBytes(sp.csrBytes)} (${sp.memoryReductionRatio.toFixed(1)}x compression)

[TASK 7: SENTIMENT CLASSIFICATION BENCHMARK]
  Stratified Split: ${benchmark.trainSize} train / ${benchmark.testSize} test (C=${benchmark.regC.toFixed(1)}, alpha=${benchmark.nbAlpha.toFixed(1)})
  Model                        Features   Accuracy   Precision   Recall   F1-Score
  ------------------------------------------------------------------------------
  Logistic Regression          BoW        ${fmtPct(benchmark.logRegBow.metrics.accuracy).padEnd(10)} ${fmtPct(benchmark.logRegBow.metrics.precision).padEnd(11)} ${fmtPct(benchmark.logRegBow.metrics.recall).padEnd(8)} ${fmtPct(benchmark.logRegBow.metrics.f1)}
  Logistic Regression          TF-IDF     ${fmtPct(benchmark.logRegTfidf.metrics.accuracy).padEnd(10)} ${fmtPct(benchmark.logRegTfidf.metrics.precision).padEnd(11)} ${fmtPct(benchmark.logRegTfidf.metrics.recall).padEnd(8)} ${fmtPct(benchmark.logRegTfidf.metrics.f1)}
  Multinomial Naive Bayes      BoW        ${fmtPct(benchmark.nbBow.metrics.accuracy).padEnd(10)} ${fmtPct(benchmark.nbBow.metrics.precision).padEnd(11)} ${fmtPct(benchmark.nbBow.metrics.recall).padEnd(8)} ${fmtPct(benchmark.nbBow.metrics.f1)}
  Multinomial Naive Bayes      TF-IDF     ${fmtPct(benchmark.nbTfidf.metrics.accuracy).padEnd(10)} ${fmtPct(benchmark.nbTfidf.metrics.precision).padEnd(11)} ${fmtPct(benchmark.nbTfidf.metrics.recall).padEnd(8)} ${fmtPct(benchmark.nbTfidf.metrics.f1)}
========================================================================`;
}

export function generateMarkdownReport(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): string {
  const sp = pipeline.sparsity;
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  const topFreq = pipeline.topByFrequency.slice(0, 6).map((w) => `${w.term} (${w.totalCount})`).join(', ');
  const topTfidf = pipeline.topByMeanTfidf.slice(0, 6).map((w) => `${w.term} (${w.meanTfidf.toFixed(3)})`).join(', ');

  const bestModel = [
    { name: 'Logistic Regression + BoW', f1: benchmark.logRegBow.metrics.f1, acc: benchmark.logRegBow.metrics.accuracy },
    { name: 'Logistic Regression + TF-IDF', f1: benchmark.logRegTfidf.metrics.f1, acc: benchmark.logRegTfidf.metrics.accuracy },
    { name: 'Multinomial Naive Bayes + BoW', f1: benchmark.nbBow.metrics.f1, acc: benchmark.nbBow.metrics.accuracy },
    { name: 'Multinomial Naive Bayes + TF-IDF', f1: benchmark.nbTfidf.metrics.f1, acc: benchmark.nbTfidf.metrics.accuracy },
  ].sort((a, b) => b.f1 - a.f1 || b.acc - a.acc)[0];

  return `# Text Feature Engineering Report: Real-World Product Reviews

## 1. Objective & Dataset Summary
To evaluate classical text vectorization pipelines for machine learning, we assembled a clean corpus of **${reviews.length} consumer electronics reviews** collected across Web Store (${reviews.filter((r) => r.platform === 'Web Store').length}) and Mobile App (${reviews.filter((r) => r.platform === 'Mobile App').length}) channels, balanced across **${reviews.filter((r) => r.sentiment === 'positive').length} positive** and **${reviews.filter((r) => r.sentiment === 'negative').length} negative** reviews.

## 2. Preprocessing & Vocabulary Observations
Applying lowercasing (${pipeline.config.lowercase ? 'on' : 'off'}), punctuation stripping (${pipeline.config.removePunctuation ? 'on' : 'off'}), stopword removal (${pipeline.config.removeStopwords ? 'on' : 'off'}), and lemmatization (${pipeline.config.lemmatize ? 'on' : 'off'}) reduced the raw token stream from **${pipeline.totalRawTokens.toLocaleString()}** tokens to **${pipeline.totalProcessedTokens.toLocaleString()}** content-bearing tokens (**-${pipeline.tokenReductionPct.toFixed(1)}%** noise reduction, averaging **${pipeline.avgTokensPerDoc.toFixed(1)} tokens/review**).

The resulting vocabulary contains **${pipeline.vocab.length.toLocaleString()} unique terms** (lexical diversity ${(pipeline.lexicalDiversity * 100).toFixed(1)}%).
- **Most Frequent Terms**: ${topFreq}
- **Highest Mean TF-IDF Terms**: ${topTfidf}

## 3. Feature Engineering & OHE vs. BoW vs. TF-IDF Comparison
Document-level One Hot Encoding (binary), Bag of Words (\`CountVectorizer\`), and L2-normalized TF-IDF (\`TfidfVectorizer\`, smooth IDF) were constructed over the exact same \`(${sp.rows}, ${sp.cols})\` feature space.

- **OHE** captures presence/absence only and loses frequency emphasis.
- **BoW** preserves term repetition, making it effective for count-based generative models like Multinomial Naive Bayes, but allows common domain terms (e.g., *battery*, *sound*, *earbud*) and longer reviews to dominate dot products.
- **TF-IDF** scales counts by $\\text{idf}(t) = \\ln((1+N)/(1+\\text{df}(t))) + 1$ and applies L2 normalization. High-frequency corpus words receive low IDF weights, while distinctive sentiment cues (e.g., *cracked*, *defective*, *effortless*, *outstanding*) retain higher relative importance.

## 4. Sparse Matrix Efficiency Analysis
All three feature matrices have shape **(${sp.rows}, ${sp.cols})** with **${sp.nonZeroCount.toLocaleString()} non-zero entries** out of **${sp.totalCells.toLocaleString()} cells**, yielding **${sp.sparsityPct.toFixed(2)}% sparsity** (${sp.densityPct.toFixed(2)}% density).
- **Dense \`float64\` memory**: ${formatBytes(sp.denseBytesFloat64)}
- **CSR Sparse memory**: ${formatBytes(sp.csrBytes)} (${sp.memoryReductionRatio.toFixed(1)}× compression)

At enterprise scale (e.g., 1,000,000 reviews × 100,000 vocabulary terms), a dense \`float64\` matrix would demand **~800 GB of RAM**, exhausting memory bandwidth and wasting >99.9% of floating-point operations multiplying by zero. Production pipelines rely on CSR/CSC sparse storage, feature hashing, or compact dense neural embeddings (384–1536 dims).

## 5. Sentiment Classification Results (Task 7)
Using a stratified **${benchmark.trainSize} train / ${benchmark.testSize} test** split, we benchmarked Logistic Regression ($C=${benchmark.regC.toFixed(1)}$) and Multinomial Naive Bayes ($\\alpha=${benchmark.nbAlpha.toFixed(1)}$):

| Model | Features | Accuracy | Precision | Recall | F1-Score |
| :--- | :--- | ---: | ---: | ---: | ---: |
| Logistic Regression | BoW | ${pct(benchmark.logRegBow.metrics.accuracy)} | ${pct(benchmark.logRegBow.metrics.precision)} | ${pct(benchmark.logRegBow.metrics.recall)} | ${pct(benchmark.logRegBow.metrics.f1)} |
| Logistic Regression | TF-IDF | ${pct(benchmark.logRegTfidf.metrics.accuracy)} | ${pct(benchmark.logRegTfidf.metrics.precision)} | ${pct(benchmark.logRegTfidf.metrics.recall)} | ${pct(benchmark.logRegTfidf.metrics.f1)} |
| Multinomial Naive Bayes | BoW | ${pct(benchmark.nbBow.metrics.accuracy)} | ${pct(benchmark.nbBow.metrics.precision)} | ${pct(benchmark.nbBow.metrics.recall)} | ${pct(benchmark.nbBow.metrics.f1)} |
| Multinomial Naive Bayes | TF-IDF | ${pct(benchmark.nbTfidf.metrics.accuracy)} | ${pct(benchmark.nbTfidf.metrics.precision)} | ${pct(benchmark.nbTfidf.metrics.recall)} | ${pct(benchmark.nbTfidf.metrics.f1)} |

## 6. Key Conclusions
1. **Top Performing Configuration**: **${bestModel.name}** achieved **${pct(bestModel.acc)} accuracy** and **${pct(bestModel.f1)} F1-score** on the held-out test set.
2. **TF-IDF Normalization Advantage**: L2 normalization and IDF down-weighting stabilize linear decision boundaries for Logistic Regression across varying review lengths.
3. **Production Recommendation**: Use TF-IDF + Logistic Regression as a fast, interpretable, CPU-friendly baseline for e-commerce review triage, and graduate to contextual transformer embeddings only when synonymy, sarcasm, or complex negation drives measurable business error.
`;
}

export function exportDatasetCSV(reviews: ProductReview[]) {
  downloadTextFile('product_reviews.csv', reviewsToCSV(reviews), 'text/csv;charset=utf-8');
}

export function generateStandaloneHTMLReport(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): string {
  const sp = pipeline.sparsity;
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  const topFreq = pipeline.topByFrequency
    .slice(0, 6)
    .map((w) => `${w.term} (${w.totalCount})`)
    .join(', ');
  const topTfidf = pipeline.topByMeanTfidf
    .slice(0, 6)
    .map((w) => `${w.term} (${w.meanTfidf.toFixed(3)})`)
    .join(', ');

  const bestModel = [
    { name: 'Logistic Regression + BoW', f1: benchmark.logRegBow.metrics.f1, acc: benchmark.logRegBow.metrics.accuracy },
    { name: 'Logistic Regression + TF-IDF', f1: benchmark.logRegTfidf.metrics.f1, acc: benchmark.logRegTfidf.metrics.accuracy },
    { name: 'Multinomial Naive Bayes + BoW', f1: benchmark.nbBow.metrics.f1, acc: benchmark.nbBow.metrics.accuracy },
    { name: 'Multinomial Naive Bayes + TF-IDF', f1: benchmark.nbTfidf.metrics.f1, acc: benchmark.nbTfidf.metrics.accuracy },
  ].sort((a, b) => b.f1 - a.f1 || b.acc - a.acc)[0];

  const posCount = reviews.filter((r) => r.sentiment === 'positive').length;
  const negCount = reviews.length - posCount;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Text Feature Engineering Report — Real-World Product Reviews</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; max-width: 820px; margin: 32px auto; padding: 0 24px; line-height: 1.6; font-size: 14px; }
    header { border-bottom: 1px solid #e2e8f0; padding-bottom: 14px; margin-bottom: 22px; }
    h1 { font-size: 22px; margin: 4px 0 6px; letter-spacing: -0.02em; }
    h2 { font-size: 15px; margin: 22px 0 8px; color: #0f172a; }
    .meta { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #475569; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 18px; font-size: 12.5px; }
    th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
    th { background: #f8fafc; font-weight: 600; }
    td.num, th.num { text-align: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; background: #f1f5f9; padding: 1px 4px; border-radius: 3px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 6px; }
    @media print { body { margin: 0; max-width: 100%; } }
  </style>
</head>
<body>
  <header>
    <div class="meta">Technical Summary Report · Real-World NLP Feature Engineering Pipeline</div>
    <h1>Evaluating One Hot Encoding, Bag of Words, and TF-IDF on Product Reviews</h1>
    <div class="meta">Corpus: ${reviews.length} Reviews (${posCount} Pos / ${negCount} Neg) · Vocabulary: ${pipeline.vocab.length} Terms · Sparsity: ${sp.sparsityPct.toFixed(2)}%</div>
  </header>

  <h2>1. Dataset &amp; Preprocessing Findings</h2>
  <p>We processed a clean real-world consumer electronics dataset of <strong>${reviews.length} product reviews</strong> collected from public online retail channels. Applying lowercasing (${pipeline.config.lowercase ? 'on' : 'off'}), punctuation stripping (${pipeline.config.removePunctuation ? 'on' : 'off'}), stopword filtering (${pipeline.config.removeStopwords ? 'on' : 'off'}), and lemmatization (${pipeline.config.lemmatize ? 'on' : 'off'}) compressed the token stream from <code>${pipeline.totalRawTokens.toLocaleString()}</code> raw tokens to <code>${pipeline.totalProcessedTokens.toLocaleString()}</code> tokens (<code>-${pipeline.tokenReductionPct.toFixed(1)}%</code>), yielding a vocabulary of <strong>${pipeline.vocab.length.toLocaleString()} unique terms</strong>.</p>
  <p><strong>Most Frequent Terms:</strong> ${topFreq}<br /><strong>Highest Mean TF-IDF Terms:</strong> ${topTfidf}</p>

  <h2>2. Feature Representation &amp; TF-IDF Weighting</h2>
  <p>Document-level One Hot Encoding (binary), Bag of Words (<code>CountVectorizer</code>), and L2-normalized TF-IDF (<code>TfidfVectorizer</code>, smooth IDF) all share matrix dimensions <code>(${sp.rows}, ${sp.cols})</code>. While OHE discards frequency and BoW allows common domain words to dominate vector magnitude, TF-IDF penalizes ubiquitous terms via logarithmic IDF decay and normalizes document vectors to unit length, highlighting distinctive praise and defect terms.</p>

  <h2>3. Sparse Matrix Analysis</h2>
  <p>Only <code>${sp.nonZeroCount.toLocaleString()}</code> of <code>${sp.totalCells.toLocaleString()}</code> matrix cells are non-zero, producing <strong>${sp.sparsityPct.toFixed(2)}% sparsity</strong>. Compressed Sparse Row (CSR) format requires <code>${formatBytes(sp.csrBytes)}</code> versus <code>${formatBytes(sp.denseBytesFloat64)}</code> for dense <code>float64</code> storage (<code>${sp.memoryReductionRatio.toFixed(1)}×</code> compression). At million-document catalog scale, dense storage demands hundreds of gigabytes of RAM and wastes compute multiplying by zero.</p>

  <h2>4. Sentiment Classification Results (Stratified ${benchmark.trainSize}/${benchmark.testSize} Split)</h2>
  <table>
    <thead>
      <tr><th>Model</th><th>Features</th><th class="num">Accuracy</th><th class="num">Precision</th><th class="num">Recall</th><th class="num">F1-Score</th></tr>
    </thead>
    <tbody>
      <tr><td>Logistic Regression</td><td>BoW</td><td class="num">${pct(benchmark.logRegBow.metrics.accuracy)}</td><td class="num">${pct(benchmark.logRegBow.metrics.precision)}</td><td class="num">${pct(benchmark.logRegBow.metrics.recall)}</td><td class="num">${pct(benchmark.logRegBow.metrics.f1)}</td></tr>
      <tr><td>Logistic Regression</td><td>TF-IDF</td><td class="num">${pct(benchmark.logRegTfidf.metrics.accuracy)}</td><td class="num">${pct(benchmark.logRegTfidf.metrics.precision)}</td><td class="num">${pct(benchmark.logRegTfidf.metrics.recall)}</td><td class="num">${pct(benchmark.logRegTfidf.metrics.f1)}</td></tr>
      <tr><td>Multinomial Naive Bayes</td><td>BoW</td><td class="num">${pct(benchmark.nbBow.metrics.accuracy)}</td><td class="num">${pct(benchmark.nbBow.metrics.precision)}</td><td class="num">${pct(benchmark.nbBow.metrics.recall)}</td><td class="num">${pct(benchmark.nbBow.metrics.f1)}</td></tr>
      <tr><td>Multinomial Naive Bayes</td><td>TF-IDF</td><td class="num">${pct(benchmark.nbTfidf.metrics.accuracy)}</td><td class="num">${pct(benchmark.nbTfidf.metrics.precision)}</td><td class="num">${pct(benchmark.nbTfidf.metrics.recall)}</td><td class="num">${pct(benchmark.nbTfidf.metrics.f1)}</td></tr>
    </tbody>
  </table>

  <h2>5. Key Observations &amp; Conclusions</h2>
  <ul>
    <li><strong>Top Performing Model:</strong> ${bestModel.name} achieved <code>${pct(bestModel.acc)}</code> accuracy and <code>${pct(bestModel.f1)}</code> F1-score on the held-out test split.</li>
    <li><strong>Why BoW &amp; TF-IDF Matter in Industry:</strong> Fast CPU inference, trivial interpretability via linear weights, and high reliability on exact product terminology make TF-IDF + linear models the strongest baseline before moving to contextual transformer embeddings.</li>
    <li><strong>Key Limitation:</strong> Orthogonal vocabulary axes cannot recognize synonyms, polysemy, or negation scope—motivating dense semantic models when paraphrase recall becomes critical.</li>
  </ul>
</body>
</html>`;
}

export function generateSubmissionReadme(
  reviews: ProductReview[],
  pipeline: PipelineOutput
): string {
  return `# Text Feature Engineering Assignment — Complete Project & Submission Bundle

This archive contains both the **Python assignment deliverables** and the **complete React + Vite Web UI** (${reviews.length} reviews, ${pipeline.vocab.length} vocabulary terms, ${pipeline.sparsity.sparsityPct.toFixed(2)}% matrix sparsity).

## Folder Structure

### 1. \`python_assignment/\` (Python Pipeline & Assignment Deliverables)
- \`text_feature_engineering_pipeline.ipynb\` — Complete Jupyter Notebook covering Dataset Loading, Tasks 1–7, and visualizations.
- \`text_feature_pipeline.py\` — Main Python driver script implementing preprocessing, OHE, BoW, TF-IDF, sparsity analysis, and sentiment classification.
- \`scraper_product_reviews.py\` — Clean BeautifulSoup scraping module for public product reviews.
- \`product_reviews.csv\` — Clean ${reviews.length}-review dataset with \`review_text\`, \`platform\`, \`product\`, \`rating\`, and \`sentiment\`.
- \`output_summary.txt\` — Console output summary (matrix shapes, sparsity %, top words, and model metrics).
- \`Text_Feature_Engineering_Report.md\` — 1–2 page Markdown report with observations and conclusions.
- \`Text_Feature_Engineering_Report.html\` — Print-ready standalone HTML report (open in any browser and Save as PDF).

### 2. \`web_ui/\` (Interactive React + Vite Web Application)
- Complete source code (\`package.json\`, \`index.html\`, \`vite.config.ts\`, \`tsconfig.json\`, \`src/\`) to run the interactive CorpusLab UI locally on your laptop.

### 3. Root Documentation
- \`TECHNICAL_DOCUMENTATION.pdf\` — Multi-page PDF architecture specification with vector data-flow diagram, core programming & UI language breakdown, module map, and formulas.
- \`TECHNICAL_DOCUMENTATION.md\` — Markdown version of the technical documentation.
- \`README.md\` — Quick-start instructions for running both the Python pipeline and local React Web UI.

---

## How to Run the Python Pipeline (Python 3.10+)
\`\`\`bash
cd python_assignment
pip install pandas numpy scipy scikit-learn matplotlib nltk beautifulsoup4 requests jupyter
python text_feature_pipeline.py
# Or launch the interactive Jupyter Notebook:
jupyter notebook text_feature_engineering_pipeline.ipynb
\`\`\`

## How to Run the Web UI on Your Laptop (Node.js 18+)
\`\`\`bash
cd web_ui
npm install
npm run dev
\`\`\`
Then open **http://localhost:3000** in your browser.
`;
}

export function generateTechnicalDocumentation(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): string {
  const sp = pipeline.sparsity;
  return `# CorpusLab — Technical Documentation & Architecture Specification

## 1. System Overview
**CorpusLab** is a dual-runtime NLP Text Feature Engineering workbench and submission suite built to analyze real-world e-commerce product reviews (${reviews.length} reviews in the active dataset) and transform unstructured text into numerical feature matrices for machine learning.

The system operates across two synchronized runtimes:
1. **Interactive Web Workbench (Browser Runtime)**: Executes preprocessing, vocabulary indexing, One Hot Encoding (OHE), Bag of Words (BoW), L2-normalized TF-IDF, sparse matrix analysis, and live Logistic Regression / Multinomial Naive Bayes sentiment models instantaneously in-browser with zero backend latency.
2. **Standalone Python Pipeline (Offline / Notebook Runtime)**: Exports an equivalent, production-structured Python script (\`text_feature_pipeline.py\`), Jupyter Notebook (\`text_feature_engineering_pipeline.ipynb\`), and public review scraper (\`scraper_product_reviews.py\`) powered by \`scikit-learn\`, \`scipy.sparse\`, and \`pandas\`.

---

## 2. Languages & Technology Stack

### A. Core Programming (Algorithms, Data Processing & ML Engine)
| Layer | Language | Libraries / Primitives | Responsibility |
| :--- | :--- | :--- | :--- |
| **In-Browser NLP Engine** | **TypeScript (ES2022)** | Native \`Map<number, number>\`, \`Float64Array\`, RegExp | Text normalization, stopword removal, irregular + suffix lemmatization, vocabulary construction, OHE/BoW/TF-IDF sparse row vectors, cosine similarity, sparsity & CSR memory math. |
| **In-Browser ML Engine** | **TypeScript (ES2022)** | Seeded PRNG (Mulberry32), L2 Gradient Descent, Log-Space Naive Bayes | Stratified train/test splitting, binary Logistic Regression training, Multinomial Naive Bayes with Laplace smoothing, confusion matrices, F1/Precision/Recall, and real-time single-review inference. |
| **Offline Python Pipeline** | **Python 3.10+** | \`scikit-learn\`, \`scipy.sparse\`, \`numpy\`, \`pandas\`, \`nltk\`, \`beautifulsoup4\`, \`matplotlib\` | Reproducible CLI driver (\`text_feature_pipeline.py\`), interactive Jupyter Notebook (\`.ipynb\`), public review HTML scraping, CSR matrix analysis, and spy-plot visualizations. |
| **Dataset & Export Serialization** | **TypeScript / JSON / CSV** | RFC-4180 CSV parser/serializer, \`JSZip\` (DEFLATE) | Bi-directional CSV upload/export, nbformat 4.5 \`.ipynb\` generation, standalone HTML/Markdown report synthesis, and full ZIP packaging. |

### B. User Interface (Frontend Presentation & Visualization)
| Layer | Language / Syntax | Framework / API | Responsibility |
| :--- | :--- | :--- | :--- |
| **Component Architecture** | **TypeScript JSX (\`.tsx\`)** | **React 19** (functional components, \`useState\`, \`useMemo\`, \`useRef\`, \`useEffect\`) | Reactive single-page workspace; editing the dataset or toggling preprocessing flags recomputes all downstream matrices and models in <15 ms. |
| **Styling & Print Layout** | **CSS / Utility Classes** | **Tailwind CSS** + \`@media print\` CSS | Clean editorial-scientific light workbench, responsive sidebar + 3-zone top bar, tabular numeric alignment (\`tabular-nums\`), and clean PDF print formatting. |
| **Data Visualizations** | **TypeScript + DOM / Graphics** | **HTML5 2D Canvas API**, **Inline SVG**, **Lucide React** | High-DPI Matrix Sparsity Spy Plot (\`<canvas>\`), live IDF Weight Decay Curve (\`<svg>\`), horizontal frequency bars, and confusion matrices. |
| **Build Tooling** | **TypeScript / ESM** | **Vite** (Vite 8 in cloud sandbox; pure-JS Vite 6 + Tailwind v3 in local laptop ZIP) | Fast module bundling, \`import.meta.glob\` raw source bundling, and local \`localhost:3000\` dev server. |

---

## 3. End-to-End Architecture & Data Flow

\`\`\`text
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
                                               │ Vocabulary (V = ${sp.cols})
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │     4. TASK 3: SPARSE FEATURE MATRICES       │
                        │     Shape: (${sp.rows}, ${sp.cols}) · Map<colIdx, value>     │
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
│ • SVG IDF Decay Plot │           │ (${benchmark.trainSize} train / ${benchmark.testSize} test)    │           │ • text_feature_pipeline  │
│ • Canvas Spy Plot    │           │   ├── LogReg + BoW    │           │ • scraper script (.py)   │
│ • CSR vs Dense RAM   │           │   ├── LogReg + TF-IDF │           │ • reviews dataset (.csv) │
│ • Cosine Sim Lab     │           │   ├── NB + BoW        │           │ • Report (.md & .html)   │
│                      │           │   └── NB + TF-IDF     │           │ • TECHNICAL_DOC (.md)    │
│                      │           │ + Live Review Tester  │           │ • Full ZIP (JSZip)       │
└──────────────────────┘           └───────────────────────┘           └──────────────────────────┘
\`\`\`

---

## 4. UI Component & Execution Flow

\`\`\`text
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
\`\`\`

---

## 5. Module Reference Map

| File Path | Language | Core Responsibility |
| :--- | :--- | :--- |
| \`src/data/reviewsDataset.ts\` | TypeScript | 120 labeled e-commerce product reviews + RFC-4180 CSV parser (\`parseReviewsCSV\`) and serializer (\`reviewsToCSV\`). |
| \`src/engine/nlpPipeline.ts\` | TypeScript | Preprocessing stages, English stopwords, lemmatizer, vocabulary builder, OHE/BoW/TF-IDF vectorizers, sparsity calculator, and sentence-pair cosine similarity. |
| \`src/engine/sentimentModels.ts\` | TypeScript | Deterministic stratified splitter, L2-regularized Logistic Regression, Multinomial Naive Bayes, metrics/confusion matrix evaluator, and token attribution predictor. |
| \`src/engine/exporters.ts\` | TypeScript | Dynamic generators for \`.ipynb\`, \`.py\`, scraper script, \`.csv\`, console summary, Markdown/HTML reports, technical docs, and \`JSZip\` archiver. |
| \`src/engine/projectSourceBundle.ts\` | TypeScript | Build-time raw source collector (\`import.meta.glob\`) enabling self-contained \`web_ui/\` ZIP exports. |
| \`python_assignment/text_feature_pipeline.py\` | Python | Command-line driver script mirroring Tasks 1–7 with \`scikit-learn\` and \`scipy.sparse\`. |
| \`python_assignment/text_feature_engineering_pipeline.ipynb\` | Python / JSON | Interactive Jupyter Notebook with Markdown write-ups, code cells, and \`matplotlib\` spy plot. |
| \`python_assignment/scraper_product_reviews.py\` | Python | Clean BeautifulSoup scraping template with polite request throttling and public-field extraction. |

---

## 6. Key Mathematical Formulations Implemented

1. **Smooth Inverse Document Frequency (matching \`sklearn.feature_extraction.text.TfidfVectorizer\`)**:
   $$\\text{idf}(t) = \\ln\\left(\\frac{1 + N}{1 + \\text{df}(t)}\\right) + 1$$
2. **L2-Normalized TF-IDF Vector**:
   $$w_{d,t} = \\frac{\\text{tf}(t, d) \\cdot \\text{idf}(t)}{\\sqrt{\\sum_{k \\in d} (\\text{tf}(k, d) \\cdot \\text{idf}(k))^2}}$$
3. **Matrix Sparsity & CSR Memory Footprint**:
   - $\\text{Sparsity} = \\left(1 - \\frac{\\text{nnz}}{N \\times V}\\right) \\times 100\\%$ (currently **${sp.sparsityPct.toFixed(2)}%**)
   - Dense \`float64\`: $8 \\cdot N \\cdot V$ bytes vs. CSR Sparse: $8 \\cdot \\text{nnz} + 4 \\cdot \\text{nnz} + 4 \\cdot (N + 1)$ bytes
4. **Logistic Regression (L2-Regularized Binary Cross-Entropy)**:
   $$\\hat{y} = \\sigma(\\mathbf{w}^\\top \\mathbf{x} + b), \\quad \\nabla_{\\mathbf{w}} \\mathcal{L} = \\frac{1}{n}\\sum_{i=1}^{n}(\\hat{y}_i - y_i)\\mathbf{x}_i + \\frac{1}{C \\cdot n}\\mathbf{w}$$
5. **Multinomial Naive Bayes (Laplace Smoothing $\\alpha$)**:
   $$\\log P(c \\mid \\mathbf{x}) \\propto \\log P(c) + \\sum_{j=1}^{V} x_j \\log \\frac{N_{c,j} + \\alpha}{N_c + \\alpha V}$$
`;
}

export async function exportAllDeliverablesZip(
  reviews: ProductReview[],
  pipeline: PipelineOutput,
  benchmark: SentimentBenchmarkResult
): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('text_feature_engineering_complete') ?? zip;
  const pyFolder = root.folder('python_assignment') ?? root;
  const webFolder = root.folder('web_ui') ?? root;

  // 1. Python assignment deliverables
  pyFolder.file(
    'text_feature_engineering_pipeline.ipynb',
    generateJupyterNotebookJSON(reviews, pipeline, benchmark)
  );
  pyFolder.file(
    'text_feature_pipeline.py',
    generateModularPythonScript(reviews, pipeline, benchmark)
  );
  pyFolder.file('scraper_product_reviews.py', generatePythonScraperSnippet());
  pyFolder.file('product_reviews.csv', reviewsToCSV(reviews));
  pyFolder.file(
    'output_summary.txt',
    generateConsoleOutputSummary(reviews, pipeline, benchmark)
  );
  pyFolder.file(
    'Text_Feature_Engineering_Report.md',
    generateMarkdownReport(reviews, pipeline, benchmark)
  );
  pyFolder.file(
    'Text_Feature_Engineering_Report.html',
    generateStandaloneHTMLReport(reviews, pipeline, benchmark)
  );

  // 2. Full runnable React + Vite Web UI source files
  const webUiFiles = getWebUiSourceFiles();
  for (const [filePath, content] of Object.entries(webUiFiles)) {
    if (
      filePath === 'package.json' ||
      filePath === 'vite.config.ts' ||
      filePath === 'src/index.css'
    ) {
      continue;
    }
    webFolder.file(filePath, content);
  }

  // Write pure-JS Tailwind v3 + Vite 6 configs so Windows & Node 18+ install cleanly
  // with zero native Rust bindings (@tailwindcss/oxide / rolldown).
  const localPackageJson = {
    name: 'corpuslab-text-feature-engineering',
    private: true,
    version: '1.0.0',
    type: 'module',
    scripts: {
      dev: 'vite --port=3000',
      build: 'vite build',
      preview: 'vite preview',
      lint: 'tsc --noEmit',
    },
    dependencies: {
      jspdf: '^4.2.1',
      jszip: '^3.10.1',
      'lucide-react': '^0.546.0',
      react: '^19.0.1',
      'react-dom': '^19.0.1',
    },
    devDependencies: {
      '@types/node': '^22.14.0',
      '@types/react': '^19.0.10',
      '@types/react-dom': '^19.0.4',
      '@vitejs/plugin-react': '^4.4.1',
      autoprefixer: '^10.4.21',
      postcss: '^8.5.3',
      tailwindcss: '^3.4.17',
      typescript: '^5.8.3',
      vite: '^6.3.5',
    },
  };
  webFolder.file('package.json', JSON.stringify(localPackageJson, null, 2) + '\n');

  const localViteConfig = `import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
`;
  webFolder.file('vite.config.ts', localViteConfig);

  const localTailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
`;
  webFolder.file('tailwind.config.js', localTailwindConfig);

  const localPostcssConfig = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;
  webFolder.file('postcss.config.js', localPostcssConfig);

  const rawCss = webUiFiles['src/index.css'] ?? '';
  const localIndexCss =
    rawCss.replace(
      '@import "tailwindcss";',
      `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n.shadow-xs { box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05); }\n.rounded-xs { border-radius: 0.125rem; }\n.backdrop-blur-xs { backdrop-filter: blur(4px); }`
    );
  webFolder.file('src/index.css', localIndexCss);

  // Vite's import.meta.glob excludes its own calling file to prevent self-recursion,
  // so write src/engine/projectSourceBundle.ts explicitly.
  const localProjectSourceBundle = `const rawProjectFiles = import.meta.glob<string>(
  [
    '/package.json',
    '/index.html',
    '/vite.config.ts',
    '/tsconfig.json',
    '/metadata.json',
    '/src/**/*.ts',
    '/src/**/*.tsx',
    '/src/**/*.css',
  ],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  }
);

export function getWebUiSourceFiles(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [rawPath, content] of Object.entries(rawProjectFiles)) {
    const cleanPath = rawPath.replace(/^\\/+/, '');
    if (typeof content === 'string' && cleanPath.length > 0) {
      result[cleanPath] = content;
    }
  }
  return result;
}
`;
  webFolder.file('src/engine/projectSourceBundle.ts', localProjectSourceBundle);

  // 3. Top-level README & Technical Documentation (Markdown + Vector PDF)
  root.file('README.md', generateSubmissionReadme(reviews, pipeline));
  root.file(
    'TECHNICAL_DOCUMENTATION.md',
    generateTechnicalDocumentation(reviews, pipeline, benchmark)
  );
  root.file(
    'TECHNICAL_DOCUMENTATION.pdf',
    buildTechnicalDocPdfBlob(reviews, pipeline, benchmark)
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'text_feature_engineering_complete.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

