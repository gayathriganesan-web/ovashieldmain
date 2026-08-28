import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Assessment, CycleEntry } from '../../types';
import { RiskBadge } from '../common/RiskBadge';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { LoadingState } from '../common/LoadingState';
import {
  ClipboardCheck,
  CalendarDays,
  Sparkles,
  FileText,
  Activity,
  ArrowRight,
  TrendingUp,
  Clock,
  Heart,
  Calendar,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface PatientDashboardProps {
  onNavigate: (tab: string) => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({ onNavigate }) => {
  const { user, profile } = useAuth();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [cycles, setCycles] = useState<CycleEntry[]>([]);
  const [latestInsight, setLatestInsight] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      try {
        setIsLoading(true);
        const [asmRes, cycRes] = await Promise.all([
          api.getAssessments(user.id),
          api.getCycles(user.id),
        ]);
        setAssessments(asmRes.assessments);
        setCycles(cycRes.cycles);

        // Fetch or default latest insight
        if (asmRes.assessments.length > 0 && asmRes.assessments[0].aiExplanation) {
          setLatestInsight(asmRes.assessments[0].aiExplanation.summary);
        } else {
          setLatestInsight(
            'Tracking your cycle length, sleep patterns, and physical symptoms helps build an accurate baseline for your healthcare provider.'
          );
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboardData();
  }, [user]);

  if (isLoading) {
    return <LoadingState message="Loading your health dashboard..." />;
  }

  const latestAssessment = assessments[0] || null;
  const latestCycle = cycles[0] || null;

  // Calculate next expected period estimate
  let nextExpectedPeriod = 'Pending Cycle Log';
  let daysUntilPeriod: number | null = null;
  let avgCycleLength = 28;

  if (cycles.length > 0) {
    const cycleLengths = cycles.filter(c => c.cycleLengthDays).map(c => c.cycleLengthDays as number);
    if (cycleLengths.length > 0) {
      avgCycleLength = Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length);
    }
    if (latestCycle) {
      const lastStartDate = new Date(latestCycle.startDate);
      const nextDate = new Date(lastStartDate.getTime() + avgCycleLength * 24 * 60 * 60 * 1000);
      nextExpectedPeriod = nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const diffDays = Math.round((nextDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
      daysUntilPeriod = diffDays;
    }
  } else if (latestAssessment?.cycleData?.lastPeriodDate) {
    const lastStartDate = new Date(latestAssessment.cycleData.lastPeriodDate);
    const len = latestAssessment.cycleData.cycleLengthDays || 28;
    const nextDate = new Date(lastStartDate.getTime() + len * 24 * 60 * 60 * 1000);
    nextExpectedPeriod = nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <div id="patient-dashboard-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-700 via-teal-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg shadow-emerald-900/10">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-200 text-xs font-semibold">
            <Activity size={13} />
            <span>PCOS Health Screening & Rhythm Tracker</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">
            Welcome back, {user?.name.split(' ')[0] || 'User'}
          </h1>
          <p className="text-emerald-100/80 text-xs sm:text-sm leading-relaxed">
            Monitor your cycle indicators, assess screening risks with deterministic medical rules, and generate AI-assisted clinical questions.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
          <button
            id="dash-quick-assessment-btn"
            onClick={() => onNavigate('assessment')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-xs hover:bg-emerald-50 transition shadow-sm cursor-pointer"
          >
            <ClipboardCheck size={16} className="text-emerald-700" />
            <span>{latestAssessment ? 'Retake Screening' : 'Start Assessment'}</span>
          </button>
          <button
            id="dash-quick-log-cycle-btn"
            onClick={() => onNavigate('cycle')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/60 hover:bg-emerald-600 border border-white/20 text-white font-semibold text-xs transition cursor-pointer"
          >
            <CalendarDays size={16} />
            <span>Track Period</span>
          </button>
        </div>
      </div>

      {/* Mandatory Safety Notice */}
      <DisclaimerBanner variant="info" />

      {/* 4 Core Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Screening Risk */}
        <div
          id="card-screening-risk"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <AlertCircle size={14} className="text-emerald-600" />
                Screening Risk
              </span>
              <RiskBadge
                category={latestAssessment?.screeningResult.riskCategory || 'Moderate'}
                score={latestAssessment?.screeningResult.riskScore}
                size="sm"
              />
            </div>

            <div>
              <div className="text-2xl font-bold font-display text-slate-900">
                {latestAssessment?.screeningResult.riskCategory || 'Moderate'} Risk
              </div>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                {latestAssessment?.screeningResult.dominantPattern || 'Calculated using deterministic rule rules based on Rotterdam markers.'}
              </p>
            </div>

            {/* Visual Risk Gauge Meter */}
            <div className="space-y-1.5 pt-1">
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-emerald-400 w-1/3" title="Low Risk Range (0-29)" />
                <div className="h-full bg-amber-400 w-1/3" title="Moderate Risk Range (30-64)" />
                <div className="h-full bg-rose-400 w-1/3" title="High Risk Range (65-100)" />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0</span>
                <span>Low</span>
                <span>Moderate</span>
                <span>High</span>
                <span>100</span>
              </div>
            </div>
          </div>

          <button
            id="card-view-assessment-btn"
            onClick={() => onNavigate('assessment')}
            className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
          >
            <span>{latestAssessment ? 'View Assessment Details' : 'Take Screening Assessment'}</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Card 2: Next Expected Period */}
        <div
          id="card-next-period"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CalendarDays size={14} className="text-rose-500" />
                Next Period
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                Estimate
              </span>
            </div>

            <div>
              <div className="text-2xl font-bold font-display text-slate-900 truncate">
                {nextExpectedPeriod}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {daysUntilPeriod !== null
                  ? daysUntilPeriod >= 0
                    ? `Estimated in ~${daysUntilPeriod} days`
                    : `Past expected window by ${Math.abs(daysUntilPeriod)} days`
                  : 'Based on your logged historical rhythm.'}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100/80 text-[11px] text-amber-900 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              <span>Est. Fertile Window: Day 12 to 16</span>
            </div>
          </div>

          <button
            id="card-view-cycle-btn"
            onClick={() => onNavigate('cycle')}
            className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
          >
            <span>Open Cycle Calendar</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Card 3: Cycle Length */}
        <div
          id="card-cycle-length"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <TrendingUp size={14} className="text-purple-600" />
                Cycle Length
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                {latestCycle?.flow || 'Medium'} Flow
              </span>
            </div>

            <div>
              <div className="text-2xl font-bold font-display text-slate-900 flex items-baseline gap-1.5">
                {latestCycle?.cycleLengthDays || avgCycleLength || 28}
                <span className="text-sm font-sans font-medium text-slate-500">days</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Average across logged cycles: <strong className="text-slate-800">{avgCycleLength} days</strong>
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-purple-50/50 border border-purple-100/70 text-[11px] text-purple-900">
              Pattern: <strong className="font-semibold">{latestAssessment?.cycleData.regularity.replace(/_/g, ' ') || 'Variable intervals'}</strong>
            </div>
          </div>

          <button
            id="card-view-insights-btn"
            onClick={() => onNavigate('insights')}
            className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-purple-700 hover:text-purple-800 cursor-pointer"
          >
            <span>Analyze Rhythm Insights</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Card 4: Health Overview / BMI */}
        <div
          id="card-health-overview"
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Heart size={14} className="text-teal-600" />
                Health Overview
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
                BMI {profile?.bmi || latestAssessment?.bmi || 24.5}
              </span>
            </div>

            <div>
              <div className="text-2xl font-bold font-display text-slate-900">
                {profile?.bmiCategory || 'Normal weight'}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Height: {profile?.heightCm || latestAssessment?.heightCm || 165} cm • Weight: {profile?.weightKg || latestAssessment?.weightKg || 65} kg
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] text-slate-700 flex justify-between items-center">
              <span>Age: <strong className="text-slate-900">{profile?.age || latestAssessment?.age || 26} yrs</strong></span>
              <span className="text-slate-300">|</span>
              <span>Reports: <strong className="text-slate-900">{assessments.length} saved</strong></span>
            </div>
          </div>

          <button
            id="card-view-reports-btn"
            onClick={() => onNavigate('reports')}
            className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
          >
            <span>View Medical Reports</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Quick Health Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            id="quick-action-assessment"
            onClick={() => onNavigate('assessment')}
            className="p-3.5 rounded-xl border border-slate-200/90 hover:border-emerald-500/50 hover:bg-emerald-50/50 transition text-left space-y-2 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ClipboardCheck size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Start Assessment</div>
              <p className="text-[11px] text-slate-500">5-step screening engine</p>
            </div>
          </button>

          <button
            id="quick-action-track-period"
            onClick={() => onNavigate('cycle')}
            className="p-3.5 rounded-xl border border-slate-200/90 hover:border-rose-500/50 hover:bg-rose-50/50 transition text-left space-y-2 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CalendarDays size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Track Period</div>
              <p className="text-[11px] text-slate-500">Log menstrual dates</p>
            </div>
          </button>

          <button
            id="quick-action-generate-insights"
            onClick={() => onNavigate('insights')}
            className="p-3.5 rounded-xl border border-slate-200/90 hover:border-purple-500/50 hover:bg-purple-50/50 transition text-left space-y-2 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Generate Insights</div>
              <p className="text-[11px] text-slate-500">AI rhythm analysis</p>
            </div>
          </button>

          <button
            id="quick-action-view-reports"
            onClick={() => onNavigate('reports')}
            className="p-3.5 rounded-xl border border-slate-200/90 hover:border-teal-500/50 hover:bg-teal-50/50 transition text-left space-y-2 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">View Reports</div>
              <p className="text-[11px] text-slate-500">PDF dossiers & labs</p>
            </div>
          </button>
        </div>
      </div>

      {/* Latest AI Insight & Recent Assessment Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Latest AI Educational Insight */}
        <div className="lg:col-span-2 rounded-2xl border border-purple-200/80 bg-gradient-to-br from-purple-50/50 via-white to-purple-50/20 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                <Sparkles size={15} />
              </div>
              <h3 className="text-sm font-bold text-purple-950 font-display">
                Latest AI Health Insight
              </h3>
            </div>
            <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
              AI-Generated
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {latestInsight}
          </p>

          {latestAssessment?.aiExplanation && (
            <div className="pt-3 border-t border-purple-100 space-y-2">
              <span className="text-[11px] font-bold text-purple-900 uppercase tracking-wider">
                Recommended Discussion Points for Doctor:
              </span>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                {latestAssessment.aiExplanation.questionsForDoctor.slice(0, 2).map((q, i) => (
                  <li key={i} className="leading-normal">{q}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-400 italic">
              AI does not diagnose or prescribe.
            </span>
            <button
              id="dash-expand-ai-insight-btn"
              onClick={() => onNavigate('insights')}
              className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
            >
              <span>Explore All Insights</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Right Col: Recent Assessment & Consultation Link */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <Clock size={16} className="text-slate-400" />
              Recent Evaluation
            </h3>

            {latestAssessment ? (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Date:</span>
                  <span className="font-semibold text-slate-800">{latestAssessment.assessmentDate}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Screening Score:</span>
                  <span className="font-mono font-bold text-emerald-700">{latestAssessment.screeningResult.riskScore}/100</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Pattern:</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[140px]" title={latestAssessment.screeningResult.dominantPattern}>
                    {latestAssessment.screeningResult.dominantPattern}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">LH/FSH Ratio:</span>
                  <span className="font-semibold text-slate-800">
                    {latestAssessment.hormoneData?.lhFshRatio ? `${latestAssessment.hormoneData.lhFshRatio}:1` : 'Not provided'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">No previous assessment logged yet. Complete your first screening to view structured trends.</p>
            )}
          </div>

          <button
            id="dash-consult-doctor-btn"
            onClick={() => onNavigate('assessment')}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>{latestAssessment ? 'Review Assessment' : 'Start Initial Assessment'}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
