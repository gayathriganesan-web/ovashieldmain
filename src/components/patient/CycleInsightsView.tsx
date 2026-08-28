import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { Sparkles, RefreshCw, CheckCircle, HelpCircle, ArrowRight, BookOpen } from 'lucide-react';

export const CycleInsightsView: React.FC = () => {
  const { user } = useAuth();
  const [insights, setInsights] = useState<{
    title: string;
    content: string;
    observations: string[];
    recommendations: string[];
    disclaimer: string;
    generatedAt: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleGenerate = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const res = await api.generateCycleInsights(user.id);
      setInsights(res.insights);
    } catch (err) {
      console.error('Failed to generate insights:', err);
      alert('Failed to generate AI insights. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="cycle-insights-view" className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="rounded-3xl border border-purple-200/80 bg-gradient-to-br from-purple-50/80 via-white to-emerald-50/50 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
            <Sparkles size={14} className="text-purple-600" />
            <span>AI-Driven Cycle & Rhythm Pattern Analysis</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-slate-900">
            Intelligent Menstrual Insights
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Our AI assistant synthesizes your recorded cycle dates, follicular intervals, flow variations, and symptom logs into structured educational summaries for your doctor visits.
          </p>
        </div>

        <button
          id="btn-generate-ai-insights"
          onClick={handleGenerate}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md shadow-purple-700/20 transition cursor-pointer shrink-0"
        >
          {isLoading ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              <span>Analyzing Rhythm Data...</span>
            </>
          ) : (
            <>
              <Sparkles size={16} />
              <span>Generate AI Insights</span>
            </>
          )}
        </button>
      </div>

      <DisclaimerBanner variant="purple" />

      {/* Generated Insights Content */}
      {insights ? (
        <div className="space-y-6 animate-in fade-in">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-purple-700">
                  Comprehensive Report
                </span>
                <h3 className="text-xl font-bold font-display text-slate-900">{insights.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">Generated on {insights.generatedAt}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold">
                AI Educational Summary
              </span>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed space-y-3 font-medium">
              <p>{insights.content}</p>
            </div>

            {/* Observations */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Key Cycle Observations
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.observations.map((obs, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-800 flex items-start gap-2.5">
                    <CheckCircle size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{obs}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900">
                Suggested Lifestyle & Clinical Discussion Points
              </h4>
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-2 text-xs text-slate-700">
                {insights.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5 shrink-0" />
                    <span className="font-medium">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 rounded-3xl border border-dashed border-slate-200 bg-white text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
            <Sparkles size={24} />
          </div>
          <h4 className="text-base font-bold text-slate-800">Ready to Analyze Cycle Rhythm</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Click "Generate AI Insights" above to synthesize your logged cycle entries into evidence-informed clinical patterns and personalized talking points for your doctor.
          </p>
        </div>
      )}
    </div>
  );
};
