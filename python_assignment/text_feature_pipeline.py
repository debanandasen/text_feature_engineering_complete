"""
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
    lowercase: bool = True,
    remove_punctuation: bool = True,
    remove_stopwords: bool = True,
    lemmatize: bool = True,
) -> List[str]:
    """Clean, tokenize, optionally filter stopwords, and lemmatize a review string."""
    processed = str(text)
    if lowercase:
        processed = processed.lower()
    if remove_punctuation:
        processed = re.sub(r"[^a-zA-Z0-9\s]", " ", processed)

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
    min_df: int = 1,
    max_features: int | None = None,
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
    test_size: float = 0.20,
) -> pd.DataFrame:
    """Compare Logistic Regression and Multinomial Naive Bayes on BoW vs TF-IDF."""
    idx = np.arange(len(y))
    train_idx, test_idx = train_test_split(idx, test_size=test_size, random_state=42, stratify=y)

    experiments = [
        ("Logistic Regression", "BoW", LogisticRegression(C=2.0, max_iter=1000), X_bow),
        ("Logistic Regression", "TF-IDF", LogisticRegression(C=2.0, max_iter=1000), X_tfidf),
        ("Multinomial NB", "BoW", MultinomialNB(alpha=1.0), X_bow),
        ("Multinomial NB", "TF-IDF", MultinomialNB(alpha=1.0), X_tfidf),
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
        print(f"\n--- {algo} ({feat_name}) ---")
        print("Confusion Matrix:\n", confusion_matrix(y[test_idx], preds))
        print(classification_report(y[test_idx], preds, target_names=["negative", "positive"]))

    return pd.DataFrame(rows)


def main(csv_path: str = "product_reviews.csv") -> None:
    df = pd.read_csv(csv_path)
    df = df.dropna(subset=["review_text"]).reset_index(drop=True)
    print(f"Loaded {len(df)} reviews from {csv_path} (reference corpus: 120 rows)")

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
    print("\nTop 10 Terms by Mean TF-IDF:")
    for i in top_idx:
        print(f"  {feature_names[i]:16s} | mean_tfidf={mean_tfidf[i]:.4f} | idf={tfidf_vec.idf_[i]:.4f}")

    # Task 7: Sentiment Benchmark
    if "sentiment" in df.columns:
        y = (df["sentiment"].str.lower() == "positive").astype(int).to_numpy()
        results_df = evaluate_sentiment_models(X_bow, X_tfidf, y)
        print("\nModel Comparison Summary:")
        print(results_df.to_string(index=False))


if __name__ == "__main__":
    main()
