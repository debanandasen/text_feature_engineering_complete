import React, { useMemo, useRef, useState } from 'react';
import { Upload, Download, Plus, RotateCcw, Search, Code2, Copy, Check } from 'lucide-react';
import { DEFAULT_REVIEWS, parseReviewsCSV, ProductReview } from '../data/reviewsDataset';
import { exportDatasetCSV, generatePythonScraperSnippet } from '../engine/exporters';

interface DatasetViewProps {
  reviews: ProductReview[];
  onSetReviews: (reviews: ProductReview[]) => void;
  isCustomDataset: boolean;
}

export const DatasetView: React.FC<DatasetViewProps> = ({
  reviews,
  onSetReviews,
  isCustomDataset,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'all' | 'Web Store' | 'Mobile App'>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'positive' | 'negative'>('all');
  const [page, setPage] = useState(1);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showScraperCode, setShowScraperCode] = useState(false);
  const [copiedScraper, setCopiedScraper] = useState(false);

  const [newPlatform, setNewPlatform] = useState<'Web Store' | 'Mobile App'>('Web Store');
  const [newProduct, setNewProduct] = useState('Sony WH-1000XM5 Wireless Headphones');
  const [newSentiment, setNewSentiment] = useState<'positive' | 'negative'>('positive');
  const [newText, setNewText] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pageSize = 15;

  const stats = useMemo(() => {
    const pos = reviews.filter((r) => r.sentiment === 'positive').length;
    const neg = reviews.length - pos;
    const webStore = reviews.filter((r) => r.platform === 'Web Store').length;
    const mobileApp = reviews.length - webStore;
    const avgWords =
      reviews.length > 0
        ? reviews.reduce((acc, r) => acc + r.review_text.trim().split(/\s+/).length, 0) / reviews.length
        : 0;
    return { pos, neg, webStore, mobileApp, avgWords };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (platformFilter !== 'all' && r.platform !== platformFilter) return false;
      if (sentimentFilter !== 'all' && r.sentiment !== sentimentFilter) return false;
      if (q) {
        return (
          r.review_text.toLowerCase().includes(q) ||
          r.product.toLowerCase().includes(q) ||
          r.review_id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reviews, searchQuery, platformFilter, sentimentFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadNotice(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const { reviews: parsed, error } = parseReviewsCSV(content);
      if (error) {
        setUploadError(error);
      } else {
        onSetReviews(parsed);
        setPage(1);
        setUploadNotice(`Loaded ${parsed.length} reviews from "${file.name}". All downstream tasks updated.`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (trimmed.length < 6) return;
    const created: ProductReview = {
      review_id: `REV-${String(reviews.length + 1).padStart(3, '0')}`,
      platform: newPlatform,
      product: newProduct.trim() || 'Consumer Audio Device',
      rating: newSentiment === 'positive' ? 5 : 1,
      sentiment: newSentiment,
      review_text: trimmed,
      verified_purchase: true,
      review_date: new Date().toISOString().slice(0, 10),
    };
    onSetReviews([created, ...reviews]);
    setNewText('');
    setShowAddForm(false);
    setPage(1);
    setUploadNotice(`Added ${created.review_id} and recomputed feature matrices.`);
  };

  const handleCopyScraper = async () => {
    try {
      await navigator.clipboard.writeText(generatePythonScraperSnippet());
      setCopiedScraper(true);
      setTimeout(() => setCopiedScraper(false), 1800);
    } catch {
      // Clipboard API fallback ignored safely
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Dataset Collection · E-Commerce Consumer Reviews
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Real-World Product Review Corpus
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Inspect the pre-loaded {reviews.length}-review e-commerce dataset or upload your own scraped CSV
            containing a <code className="font-mono text-xs text-slate-800">review_text</code> column. Every change
            propagates immediately across preprocessing, feature matrices, sparsity, and sentiment models.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload CSV
          </button>
          <button
            type="button"
            onClick={() => exportDatasetCSV(reviews)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Review
          </button>
          {isCustomDataset && (
            <button
              type="button"
              onClick={() => {
                onSetReviews(DEFAULT_REVIEWS);
                setUploadNotice('Restored default 120-review e-commerce product corpus.');
                setUploadError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Default
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banners */}
      {uploadError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {uploadError}
        </div>
      )}
      {uploadNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {uploadNotice}
        </div>
      )}

      {/* Optional Add Custom Review Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddReview}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Append New Product Review</h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Channel</label>
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value as 'Web Store' | 'Mobile App')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="Web Store">Web Store</option>
                <option value="Mobile App">Mobile App</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Product Name</label>
              <input
                type="text"
                value={newProduct}
                onChange={(e) => setNewProduct(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Sentiment Label</label>
              <select
                value={newSentiment}
                onChange={(e) => setNewSentiment(e.target.value as 'positive' | 'negative')}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="positive">Positive (5 stars)</option>
                <option value="negative">Negative (1 star)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Review Text</label>
            <textarea
              rows={2}
              required
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Write a realistic product review to include in the pipeline..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors"
            >
              Save Review to Corpus
            </button>
          </div>
        </form>
      )}

      {/* Key Corpus KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Reviews</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {reviews.length.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {reviews.length >= 100 ? 'Meets >=100 minimum' : 'Add rows to reach 100+'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Sentiment Balance</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {stats.pos} / {stats.neg}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Positive vs. Negative labels
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Channel Split</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {stats.webStore} / {stats.mobileApp}
          </div>
          <div className="mt-1 text-xs text-slate-500">Web Store · Mobile App</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Avg. Review Length</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {stats.avgWords.toFixed(1)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Raw words per document</div>
        </div>
      </div>

      {/* Main Reviews Table Card */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {/* Filter Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search review text, product, or ID..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['all', 'Web Store', 'Mobile App'] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => {
                    setPlatformFilter(plat);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    platformFilter === plat
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {plat === 'all' ? 'All Channels' : plat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['all', 'positive', 'negative'] as const).map((sent) => (
                <button
                  key={sent}
                  type="button"
                  onClick={() => {
                    setSentimentFilter(sent);
                    setPage(1);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    sentimentFilter === sent
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sent === 'all' ? 'All Sentiment' : sent === 'positive' ? 'Positive' : 'Negative'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* High-Density Data Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 pl-4 pr-3 whitespace-nowrap">ID</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Source</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Product</th>
                <th className="py-2.5 px-3 whitespace-nowrap text-right">Rating</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Sentiment</th>
                <th className="py-2.5 pl-3 pr-4">review_text</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    No reviews match the active filters. Clear the search query or switch filters.
                  </td>
                </tr>
              ) : (
                pageItems.map((rev) => (
                  <tr key={rev.review_id} className="hover:bg-slate-50/80 transition-colors align-top">
                    <td className="py-2.5 pl-4 pr-3 font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                      {rev.review_id}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                      {rev.platform}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-medium text-slate-800 max-w-[180px] truncate">
                      {rev.product}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-right text-slate-700 whitespace-nowrap">
                      {rev.rating}.0 / 5
                    </td>
                    <td className="py-2.5 px-3 text-xs font-medium whitespace-nowrap">
                      <span
                        className={
                          rev.sentiment === 'positive' ? 'text-emerald-700' : 'text-red-700'
                        }
                      >
                        {rev.sentiment === 'positive' ? 'Positive' : 'Negative'}
                      </span>
                    </td>
                    <td className="py-2.5 pl-3 pr-4 text-sm text-slate-700 leading-relaxed">
                      {rev.review_text}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-600">
          <div className="font-mono tabular-nums">
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} reviews
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-mono tabular-nums text-slate-500">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Ethical Scraping Reference */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between p-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Python Scraping Template (BeautifulSoup · Public Reviews Only)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Reference script for collecting public e-commerce product reviews into CSV without sensitive user data.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowScraperCode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <Code2 className="h-3.5 w-3.5" />
            {showScraperCode ? 'Hide Script' : 'View Script'}
          </button>
        </div>
        {showScraperCode && (
          <div className="border-t border-slate-200 p-4">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={handleCopyScraper}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {copiedScraper ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedScraper ? 'Copied' : 'Copy Code'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
              <code>{generatePythonScraperSnippet()}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
