import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Shield,
  ClipboardCheck,
  CalendarDays,
  Sparkles,
  Stethoscope,
  FileDown,
  ArrowRight,
  HeartPulse,
  CheckCircle2,
  Lock,
  Activity,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onSelectDoctor: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onSelectDoctor }) => {
  const { switchRole, switchPatientAccount } = useAuth();

  return (
    <div id="landing-page-root" className="min-h-screen bg-gradient-to-b from-emerald-50/40 via-white to-purple-50/30 text-slate-900">
      {/* Top Navbar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
            <Shield size={22} className="stroke-[2.2]" />
          </div>
          <div>
            <span className="text-xl font-bold font-display tracking-tight text-slate-900 flex items-center gap-1.5">
              OvaShield
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-sans">
                PCOS Platform
              </span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="landing-doctor-portal-btn"
            onClick={onSelectDoctor}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
          >
            <Stethoscope size={14} className="text-emerald-700" />
            <span>Doctor Portal</span>
          </button>

          <button
            id="landing-signin-btn"
            onClick={onGetStarted}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm cursor-pointer"
          >
            Launch Patient App
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-in fade-in">
          <HeartPulse size={14} className="text-emerald-600" />
          <span>Evidence-Based PCOS Health Screening & Rhythm Monitoring</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold font-display text-slate-900 tracking-tight max-w-4xl mx-auto leading-[1.15]">
          Understand Your Hormonal Rhythm With{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-purple-600">
            Clinical Precision
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          OvaShield combines deterministic rule-based screening with menstrual cycle tracking, laboratory ratio analysis, and AI-assisted clinical questions to support your healthcare journey.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            id="hero-start-screening-btn"
            onClick={async () => {
              await switchRole('patient');
              onGetStarted();
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg shadow-emerald-600/25 transition cursor-pointer"
          >
            <ClipboardCheck size={18} />
            <span>Start Free PCOS Screening</span>
            <ArrowRight size={16} />
          </button>

          <button
            id="hero-doctor-view-btn"
            onClick={async () => {
              await switchRole('doctor');
              onSelectDoctor();
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold shadow-xs transition cursor-pointer"
          >
            <Stethoscope size={18} className="text-emerald-600" />
            <span>Physician Clinical Dashboard</span>
          </button>
        </div>

        {/* Demo Patient Fast-Pickers */}
        <div className="pt-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Try Demo Patient Profiles:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              onClick={async () => {
                await switchPatientAccount('sophia@example.com');
                onGetStarted();
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-slate-800 font-semibold cursor-pointer shadow-2xs"
            >
              Sophia Miller <span className="text-rose-600 font-bold ml-1">(High Risk)</span>
            </button>
            <button
              onClick={async () => {
                await switchPatientAccount('aria@example.com');
                onGetStarted();
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-amber-200 hover:bg-amber-50 text-slate-800 font-semibold cursor-pointer shadow-2xs"
            >
              Aria Patel <span className="text-amber-600 font-bold ml-1">(Moderate Risk)</span>
            </button>
            <button
              onClick={async () => {
                await switchPatientAccount('emma@example.com');
                onGetStarted();
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50 text-slate-800 font-semibold cursor-pointer shadow-2xs"
            >
              Emma Watson <span className="text-emerald-600 font-bold ml-1">(Low Risk)</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3 Core Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pillar 1 */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shadow-inner">
              <ClipboardCheck size={24} />
            </div>
            <h3 className="text-lg font-bold font-display text-slate-900">Deterministic Screening Engine</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Risk scores are computed with transparent, rule-based medical thresholds based on the Rotterdam consensus—never hallucinated by an unconstrained AI model.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center shadow-inner">
              <CalendarDays size={24} />
            </div>
            <h3 className="text-lg font-bold font-display text-slate-900">Menstrual & Fertile Window Tracker</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Interactive monthly calendar mapping flow intensity, pain scores, estimated ovulation windows, and cycle length variance over time.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center shadow-inner">
              <Sparkles size={24} />
            </div>
            <h3 className="text-lg font-bold font-display text-slate-900">AI Educational Guidance</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Safe, structured AI explanations and customized talking points to bring to your gynecologist or endocrinologist with exportable PDF dossiers.
            </p>
          </div>
        </div>
      </section>

      {/* Mandatory Clinical Disclaimer Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-t border-slate-200/80 text-center space-y-3">
        <p className="text-xs text-slate-500 max-w-2xl mx-auto leading-relaxed">
          <strong className="text-slate-800">Medical Notice:</strong> OvaShield is an informational screening, tracking, and educational platform. It does not provide medical diagnoses, clinical treatment plans, or prescription recommendations. Always consult a licensed physician for clinical evaluations.
        </p>
        <p className="text-[11px] text-slate-400 font-mono">
          © {new Date().getFullYear()} OvaShield Health Technologies • Confidential & Secure
        </p>
      </footer>
    </div>
  );
};
