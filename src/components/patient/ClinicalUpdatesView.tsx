import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { ClinicalUpdate } from '../../types';
import { LoadingState } from '../common/LoadingState';
import { Newspaper, Search, BookOpen, ExternalLink, Tag, X, Clock, Award, Sparkles } from 'lucide-react';

export const ClinicalUpdatesView: React.FC = () => {
  const [updates, setUpdates] = useState<ClinicalUpdate[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeArticle, setActiveArticle] = useState<ClinicalUpdate | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const topics = [
    'All',
    'PCOS',
    'Hormones',
    'Menstrual Health',
    'Nutrition',
    'Sleep & Stress',
    'Exercise',
    'Research',
  ];

  useEffect(() => {
    async function loadUpdates() {
      try {
        setIsLoading(true);
        const res = await api.getClinicalUpdates(selectedTopic);
        setUpdates(res.updates || []);
      } catch (err) {
        console.error('Failed to load clinical updates:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadUpdates();
  }, [selectedTopic]);

  const filteredUpdates = updates.filter(u =>
    u.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="clinical-updates-view" className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
              <Newspaper size={14} />
              <span>Evidence-Based Healthcare Digest</span>
            </div>
            <h2 className="text-2xl font-bold font-display text-slate-900">Clinical Updates & Research</h2>
            <p className="text-xs text-slate-500">
              Curated peer-reviewed findings, dietary protocols, and endocrine research for polycystic ovary syndrome.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search topics or keywords..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs text-slate-900 focus:outline-emerald-600 focus:bg-white"
            />
          </div>
        </div>

        {/* Topic Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          {topics.map(topic => (
            <button
              key={topic}
              id={`filter-topic-${topic.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              onClick={() => setSelectedTopic(topic)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                selectedTopic === topic
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Article Grid */}
      {isLoading ? (
        <LoadingState message="Fetching clinical research..." />
      ) : filteredUpdates.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-xs">
          No clinical articles found matching your query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredUpdates.map(article => (
            <div
              key={article.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition group cursor-pointer"
              onClick={() => setActiveArticle(article)}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100">
                    {article.topic}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                    <Clock size={11} />
                    {article.readTimeMinutes ? `${article.readTimeMinutes} min read` : '4 min read'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition font-display line-clamp-2">
                  {article.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {article.summary}
                </p>

                {article.keyTakeaway && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                    <strong className="text-slate-800 font-semibold block mb-0.5">Key Takeaway:</strong>
                    <span className="line-clamp-2">{article.keyTakeaway}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-medium truncate max-w-[170px]" title={article.evidenceSource}>
                  {article.evidenceSource}
                </span>
                <span className="text-emerald-700 font-semibold text-[11px] group-hover:translate-x-0.5 transition-transform shrink-0">
                  Read Article →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Article Modal */}
      {activeArticle && (
        <div
          id="modal-article-view"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {activeArticle.topic}
                </span>
                <h3 className="text-xl font-bold font-display text-slate-900 pt-1">
                  {activeArticle.title}
                </h3>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-400">
                  <span>Source: {activeArticle.evidenceSource}</span>
                  <span>•</span>
                  <span>{new Date(activeArticle.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <span>•</span>
                  <span>{activeArticle.readTimeMinutes} min read</span>
                </div>
              </div>

              <button
                onClick={() => setActiveArticle(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p className="font-medium text-slate-800 text-sm">{activeArticle.summary}</p>
              
              <div className="text-xs sm:text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                {activeArticle.content}
              </div>

              {activeArticle.keyTakeaway && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                    <Award size={14} className="text-emerald-700" />
                    <span>Evidence-Based Key Takeaway:</span>
                  </h4>
                  <p className="text-xs text-emerald-950 font-medium leading-relaxed">
                    {activeArticle.keyTakeaway}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs">
              <span className="text-slate-400 text-[11px]">Peer-reviewed synthesis for patient education</span>
              <button
                onClick={() => setActiveArticle(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
