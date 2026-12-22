import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Menu, X } from 'lucide-react';
import { DEFAULT_REVIEWS, ProductReview } from './data/reviewsDataset';
import {
  DEFAULT_PIPELINE_CONFIG,
  PipelineConfig,
  runFeaturePipeline,
} from './engine/nlpPipeline';
import { runSentimentBenchmark } from './engine/sentimentModels';
import { exportAllDeliverablesZip } from './engine/exporters';
import { DatasetView } from './components/DatasetView';
import { PreprocessingVocabView } from './components/PreprocessingVocabView';
import { FeatureMatricesView } from './components/FeatureMatricesView';
import { SparsityAnalysisView } from './components/SparsityAnalysisView';
import { SentimentUseCaseView } from './components/SentimentUseCaseView';
import { DeliverablesReportView } from './components/DeliverablesReportView';

type SectionId =
  | 'dataset'
  | 'preprocessing'
  | 'matrices'
  | 'sparsity'
  | 'sentiment'
  | 'deliverables';

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('dataset');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [reviews, setReviews] = useState<ProductReview[]>(DEFAULT_REVIEWS);
  const [isCustomDataset, setIsCustomDataset] = useState(false);
  const [config, setConfig] = useState<PipelineConfig>(DEFAULT_PIPELINE_CONFIG);
  const [modelParams, setModelParams] = useState({
    testRatio: 0.2,
    regC: 2.0,
    nbAlpha: 1.0,
  });

  const pipeline = useMemo(() => runFeaturePipeline(reviews, config), [reviews, config]);

  const benchmark = useMemo(
    () =>
      runSentimentBenchmark(
        reviews,
        pipeline,
        modelParams.testRatio,
        modelParams.regC,
        modelParams.nbAlpha
      ),
    [reviews, pipeline, modelParams]
  );

  const bestF1 = useMemo(() => {
    return Math.max(
      benchmark.logRegBow.metrics.f1,
      benchmark.logRegTfidf.metrics.f1,
      benchmark.nbBow.metrics.f1,
      benchmark.nbTfidf.metrics.f1
    );
  }, [benchmark]);

  const navItems: {
    id: SectionId;
    index: string;
    label: string;
    shortLabel: string;
    meta: string;
  }[] = [
    {
      id: 'dataset',
      index: '00',
      label: 'Dataset Collection',
      shortLabel: 'Dataset',
      meta: `${reviews.length} reviews`,
    },
    {
      id: 'preprocessing',
      index: '01–02',
      label: 'Preprocessing & Vocab',
      shortLabel: 'Preprocess',
      meta: `V = ${pipeline.vocab.length}`,
    },
    {
      id: 'matrices',
      index: '03–04',
      label: 'Feature Matrices',
      shortLabel: 'Matrices',
      meta: 'OHE · BoW · TF-IDF',
    },
    {
      id: 'sparsity',
      index: '05–06',
      label: 'Sparsity & Real-World',
      shortLabel: 'Sparsity',
      meta: `${pipeline.sparsity.sparsityPct.toFixed(1)}% zeros`,
    },
    {
      id: 'sentiment',
      index: '07',
      label: 'Sentiment Models',
      shortLabel: 'Sentiment',
      meta: `F1 ${(bestF1 * 100).toFixed(1)}%`,
    },
    {
      id: 'deliverables',
      index: '08',
      label: 'Deliverables & Report',
      shortLabel: 'Report',
      meta: '.ipynb · .py · .csv',
    },
  ];

  const currentIdx = navItems.findIndex((item) => item.id === activeSection);
  const prevItem = currentIdx > 0 ? navItems[currentIdx - 1] : null;
  const nextItem = currentIdx < navItems.length - 1 ? navItems[currentIdx + 1] : null;

  const handleSelectSection = (id: SectionId) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetReviews = (next: ProductReview[]) => {
    setReviews(next);
    setIsCustomDataset(next !== DEFAULT_REVIEWS);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle pipeline navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection('dataset')}
              className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              CorpusLab
            </button>
          </div>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {[navItems[0], navItems[1], navItems[2], navItems[4], navItems[5]].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-blue-700 text-slate-900'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => void exportAllDeliverablesZip(reviews, pipeline, benchmark)}
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Download ZIP
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="space-y-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isActive
                      ? 'bg-blue-50 font-semibold text-blue-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>
                    <span className="font-mono text-xs text-slate-400 mr-2">{item.index}</span>
                    {item.label}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500">{item.meta}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Workspace Canvas: 256px Sidebar + Main Content Viewport */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-slate-200 bg-white px-4 py-6">
          <div className="px-2">
            <div className="text-xs font-semibold text-slate-900">Assignment Pipeline</div>
            <p className="mt-0.5 text-xs text-slate-500">
              Text Feature Engineering · Real-World Reviews
            </p>
          </div>

          <nav className="mt-5 space-y-1" aria-label="Assignment sections">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>
                      {item.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-400">
                      {item.index}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                    {item.meta}
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Compact Live Pipeline Summary in Sidebar Footer */}
          <div className="mt-auto border-t border-slate-200 pt-4 px-2 space-y-2 text-xs">
            <div className="font-medium text-slate-900">Active Pipeline State</div>
            <div className="space-y-1 font-mono text-[11px] tabular-nums text-slate-600">
              <div className="flex justify-between">
                <span>Documents (N)</span>
                <span className="text-slate-900">{pipeline.sparsity.rows}</span>
              </div>
              <div className="flex justify-between">
                <span>Vocabulary (V)</span>
                <span className="text-slate-900">{pipeline.sparsity.cols}</span>
              </div>
              <div className="flex justify-between">
                <span>Sparsity</span>
                <span className="text-slate-900">{pipeline.sparsity.sparsityPct.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Stopwords</span>
                <span className="text-slate-900">{config.removeStopwords ? 'Filtered' : 'Kept'}</span>
              </div>
              <div className="flex justify-between">
                <span>Lemmatization</span>
                <span className="text-slate-900">{config.lemmatize ? 'Enabled' : 'Off'}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            {activeSection === 'dataset' && (
              <DatasetView
                reviews={reviews}
                onSetReviews={handleSetReviews}
                isCustomDataset={isCustomDataset}
              />
            )}
            {activeSection === 'preprocessing' && (
              <PreprocessingVocabView
                reviews={reviews}
                config={config}
                onChangeConfig={setConfig}
                pipeline={pipeline}
              />
            )}
            {activeSection === 'matrices' && (
              <FeatureMatricesView reviews={reviews} pipeline={pipeline} />
            )}
            {activeSection === 'sparsity' && <SparsityAnalysisView pipeline={pipeline} />}
            {activeSection === 'sentiment' && (
              <SentimentUseCaseView
                pipeline={pipeline}
                benchmark={benchmark}
                testRatio={modelParams.testRatio}
                regC={modelParams.regC}
                nbAlpha={modelParams.nbAlpha}
                onChangeParams={setModelParams}
              />
            )}
            {activeSection === 'deliverables' && (
              <DeliverablesReportView
                reviews={reviews}
                pipeline={pipeline}
                benchmark={benchmark}
              />
            )}

            {/* Sequential Workflow Footer Navigation */}
            <div className="no-print mt-10 flex items-center justify-between gap-4 border-t border-slate-200 pt-5">
              <div>
                {prevItem && (
                  <button
                    type="button"
                    onClick={() => handleSelectSection(prevItem.id)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    {prevItem.label}
                  </button>
                )}
              </div>
              <div>
                {nextItem && (
                  <button
                    type="button"
                    onClick={() => handleSelectSection(nextItem.id)}
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {nextItem.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
