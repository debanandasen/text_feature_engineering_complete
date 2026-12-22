# Text Feature Engineering Assignment — Complete Project & Submission Bundle

This archive contains both the **Python assignment deliverables** and the **complete React + Vite Web UI** (120 reviews, 929 vocabulary terms, 98.23% matrix sparsity).

## Folder Structure

### 1. `python_assignment/` (Python Pipeline & Assignment Deliverables)
- `text_feature_engineering_pipeline.ipynb` — Complete Jupyter Notebook covering Dataset Loading, Tasks 1–7, and visualizations.
- `text_feature_pipeline.py` — Main Python driver script implementing preprocessing, OHE, BoW, TF-IDF, sparsity analysis, and sentiment classification.
- `scraper_product_reviews.py` — Clean BeautifulSoup scraping module for public product reviews.
- `product_reviews.csv` — Clean 120-review dataset with `review_text`, `platform`, `product`, `rating`, and `sentiment`.
- `output_summary.txt` — Console output summary (matrix shapes, sparsity %, top words, and model metrics).
- `Text_Feature_Engineering_Report.md` — 1–2 page Markdown report with observations and conclusions.
- `Text_Feature_Engineering_Report.html` — Print-ready standalone HTML report (open in any browser and Save as PDF).

### 2. `web_ui/` (Interactive React + Vite Web Application)
- Complete source code (`package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `src/`) to run the interactive CorpusLab UI locally on your laptop.

### 3. Root Documentation
- `TECHNICAL_DOCUMENTATION.pdf` — Multi-page PDF architecture specification with vector data-flow diagram, core programming & UI language breakdown, module map, and formulas.
- `TECHNICAL_DOCUMENTATION.md` — Markdown version of the technical documentation.
- `README.md` — Quick-start instructions for running both the Python pipeline and local React Web UI.

---

## How to Run the Python Pipeline (Python 3.10+)
```bash
cd python_assignment
pip install pandas numpy scipy scikit-learn matplotlib nltk beautifulsoup4 requests jupyter
python text_feature_pipeline.py
# Or launch the interactive Jupyter Notebook:
jupyter notebook text_feature_engineering_pipeline.ipynb
```

## How to Run the Web UI on Your Laptop (Node.js 18+)
```bash
cd web_ui
npm install
npm run dev
```
Then open **http://localhost:3000** in your browser.
