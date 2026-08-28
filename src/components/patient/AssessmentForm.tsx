import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { calculateBMI } from '../../services/screeningEngine';
import { generatePCOSPDFReport } from '../../services/pdfReportGenerator';
import {
  MenstrualData,
  HormoneLabData,
  SymptomsData,
  LifestyleData,
  Assessment,
  ScreeningResult,
} from '../../types';
import { RiskBadge } from '../common/RiskBadge';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import confetti from 'canvas-confetti';
import {
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  FileDown,
  Sparkles,
  RefreshCw,
  HelpCircle,
  Activity,
  Heart,
  Scale,
  Calendar,
  TestTubes,
  Stethoscope,
} from 'lucide-react';

interface AssessmentFormProps {
  onComplete?: () => void;
  onNavigateToReports?: () => void;
}

export const AssessmentForm: React.FC<AssessmentFormProps> = ({ onComplete, onNavigateToReports }) => {
  const { user, profile } = useAuth();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [completedAssessment, setCompletedAssessment] = useState<Assessment | null>(null);

  // Form State
  const [age, setAge] = useState<number>(profile?.age || 26);
  const [heightCm, setHeightCm] = useState<number>(profile?.heightCm || 165);
  const [weightKg, setWeightKg] = useState<number>(profile?.weightKg || 68);

  const [cycleData, setCycleData] = useState<MenstrualData>({
    cycleLengthDays: 35,
    periodDurationDays: 5,
    regularity: 'somewhat_irregular',
    lastPeriodDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    missedPeriodsPastYear: 2,
    flowIntensity: 'moderate',
    painLevel: 'moderate',
  });

  const [hormoneData, setHormoneData] = useState<HormoneLabData>({
    lh: undefined,
    fsh: undefined,
    lhFshRatio: undefined,
    totalTestosterone: undefined,
    freeTestosterone: undefined,
    fastingInsulin: undefined,
    fastingGlucose: undefined,
    amh: undefined,
    prolactin: undefined,
    tsh: undefined,
  });

  const [symptoms, setSymptoms] = useState<SymptomsData>({
    excessHairGrowthHirsutism: true,
    acneCysticOrAdult: true,
    hairThinningScalp: false,
    skinDarkeningAcanthosis: false,
    skinTags: false,
    unexplainedWeightGain: true,
    difficultyLosingWeight: true,
    severeFatigue: true,
    moodSwingsAnxiety: false,
    pelvicPain: false,
    sleepApneaOrSnoring: false,
  });

  const [lifestyleData, setLifestyleData] = useState<LifestyleData>({
    sleepHours: 7,
    stressLevel: 'moderate',
    physicalActivityLevel: 'moderate',
    dietPattern: 'balanced',
    smokingOrAlcohol: false,
  });

  // Calculate live BMI
  const { bmi, category: bmiCategory } = calculateBMI(heightCm, weightKg);

  // Auto-calculate LH/FSH ratio when both are entered
  useEffect(() => {
    if (hormoneData.lh && hormoneData.fsh && hormoneData.fsh > 0) {
      const ratio = Number((hormoneData.lh / hormoneData.fsh).toFixed(2));
      setHormoneData(prev => ({ ...prev, lhFshRatio: ratio }));
    }
  }, [hormoneData.lh, hormoneData.fsh]);

  const handleNextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        patientId: user?.id || 'usr_pat_1',
        age,
        heightCm,
        weightKg,
        cycleData,
        hormoneData,
        symptoms,
        lifestyleData,
      };

      const res = await api.submitAssessment(payload);
      setCompletedAssessment(res.assessment);

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // Safe fallback if confetti isn't supported
      }
    } catch (err) {
      console.error('Failed to submit assessment:', err);
      alert('Failed to evaluate assessment. Please verify your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // If completed, show structured screening result dossier
  if (completedAssessment) {
    const res = completedAssessment.screeningResult;
    return (
      <div id="assessment-result-view" className="space-y-6 max-w-4xl mx-auto animate-in fade-in">
        {/* Result Header Card */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold mb-2">
                <CheckCircle2 size={14} className="text-emerald-600" />
                <span>Deterministic Screening Evaluation Completed</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900">
                PCOS Screening Estimate
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Evaluated on {completedAssessment.assessmentDate} for {completedAssessment.patientName}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                id="btn-download-pdf-report"
                onClick={() => generatePCOSPDFReport(completedAssessment)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition cursor-pointer"
              >
                <FileDown size={16} />
                <span>Download PDF Report</span>
              </button>
            </div>
          </div>

          {/* Primary Score & Pattern Highlight Box */}
          <div
            className={`p-6 rounded-2xl border ${
              res.riskCategory === 'High'
                ? 'bg-rose-50/70 border-rose-200'
                : res.riskCategory === 'Moderate'
                ? 'bg-amber-50/70 border-amber-200'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Screening Result</span>
                <div className="text-3xl sm:text-4xl font-bold font-display text-slate-900 flex items-center gap-3">
                  <span>{res.riskCategory} Risk</span>
                  <RiskBadge category={res.riskCategory} score={res.riskScore} size="lg" />
                </div>
                <p className="text-sm font-semibold text-slate-800 pt-1">
                  Dominant Profile: {res.dominantPattern}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {res.patternDescription}
                </p>
              </div>

              <div className="shrink-0 text-center sm:text-right p-4 rounded-xl bg-white/80 border border-slate-200/60 shadow-2xs">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Deterministic Score</span>
                <div className="text-3xl font-mono font-bold text-slate-900">{res.riskScore}<span className="text-base text-slate-400 font-sans">/100</span></div>
                <span className="text-[10px] text-slate-500">Evidence-based weights</span>
              </div>
            </div>
          </div>

          {/* Score Breakdown Table */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Score Breakdown by Category</h4>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-center">
                <span className="text-[10px] text-slate-500 block">Menstrual Cycle</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{res.breakdown.cycleScore}</span>
                <span className="text-[10px] text-slate-400 block">/30 pts</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-center">
                <span className="text-[10px] text-slate-500 block">Symptoms</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{res.breakdown.symptomScore}</span>
                <span className="text-[10px] text-slate-400 block">/30 pts</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-center">
                <span className="text-[10px] text-slate-500 block">Hormone Labs</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{res.breakdown.labScore}</span>
                <span className="text-[10px] text-slate-400 block">/20 pts</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-center">
                <span className="text-[10px] text-slate-500 block">BMI & Metabolic</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{res.breakdown.bmiScore}</span>
                <span className="text-[10px] text-slate-400 block">/10 pts</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-center col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-500 block">Lifestyle</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{res.breakdown.lifestyleScore}</span>
                <span className="text-[10px] text-slate-400 block">/10 pts</span>
              </div>
            </div>
          </div>

          {/* Key Contributing Factors */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Key Identified Factors</h4>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              {res.keyContributingFactors.map((factor, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <span>{factor}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI-Powered Explanation Section */}
          {completedAssessment.aiExplanation && (
            <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50/60 via-white to-purple-50/30 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Sparkles size={16} />
                  </div>
                  <h4 className="text-sm font-bold text-purple-950 font-display">
                    AI-Powered Educational Explanation
                  </h4>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                  Educational Insights
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                {completedAssessment.aiExplanation.summary}
              </p>

              <div className="space-y-2 pt-2 border-t border-purple-100">
                <h5 className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                  Key Questions to Discuss With Your Doctor:
                </h5>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                  {completedAssessment.aiExplanation.questionsForDoctor.map((q, i) => (
                    <li key={i} className="leading-relaxed font-medium">{q}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Mandatory Medical Safety Disclaimer */}
          <DisclaimerBanner variant="warning" />

          {/* Bottom Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <button
              id="btn-retake-assessment"
              onClick={() => {
                setCompletedAssessment(null);
                setCurrentStep(1);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Take Another Assessment</span>
            </button>

            <div className="flex gap-2">
              {onNavigateToReports && (
                <button
                  id="btn-nav-reports"
                  onClick={onNavigateToReports}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shadow-xs"
                >
                  View All Saved Reports
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="assessment-form-container" className="space-y-6 max-w-4xl mx-auto">
      {/* Header & Step Indicator */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
            Standardized PCOS Screening Engine
          </span>
          <h2 className="text-2xl font-bold font-display text-slate-900">
            Health & Symptom Assessment
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete the 5 sections below to generate your deterministic screening estimate and AI clinical questions.
          </p>
        </div>

        {/* Step Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold text-slate-600">
            <span className={currentStep >= 1 ? 'text-emerald-700' : 'text-slate-400'}>1. Basic Info</span>
            <span className={currentStep >= 2 ? 'text-emerald-700' : 'text-slate-400'}>2. Menstrual</span>
            <span className={currentStep >= 3 ? 'text-emerald-700' : 'text-slate-400'}>3. Labs (Optional)</span>
            <span className={currentStep >= 4 ? 'text-emerald-700' : 'text-slate-400'}>4. Symptoms</span>
            <span className={currentStep >= 5 ? 'text-emerald-700' : 'text-slate-400'}>5. Lifestyle</span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* ========================================================= */}
        {/* STEP 1: Basic Information */}
        {/* ========================================================= */}
        {currentStep === 1 && (
          <div id="step-1-basic-info" className="space-y-6 animate-in fade-in">
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-xs text-emerald-950 flex items-center gap-2">
              <Scale size={16} className="text-emerald-700 shrink-0" />
              <span>Your height and weight are used to compute body mass index (BMI) for metabolic correlation.</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Age (years)</label>
                <input
                  id="input-age"
                  type="number"
                  min={12}
                  max={65}
                  value={age}
                  onChange={e => setAge(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Height (cm)</label>
                <input
                  id="input-height"
                  type="number"
                  min={100}
                  max={230}
                  value={heightCm}
                  onChange={e => setHeightCm(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Weight (kg)</label>
                <input
                  id="input-weight"
                  type="number"
                  min={30}
                  max={250}
                  value={weightKg}
                  onChange={e => setWeightKg(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />
              </div>
            </div>

            {/* Live BMI Display */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 font-medium">Auto-Calculated BMI</span>
                <div className="text-xl font-bold font-mono text-slate-900">{bmi} kg/m²</div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white border border-slate-200 text-slate-700 shadow-2xs">
                Category: {bmiCategory}
              </span>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 2: Menstrual Information */}
        {/* ========================================================= */}
        {currentStep === 2 && (
          <div id="step-2-menstrual-info" className="space-y-6 animate-in fade-in">
            <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100 text-xs text-rose-950 flex items-center gap-2">
              <Calendar size={16} className="text-rose-600 shrink-0" />
              <span>Menstrual cycle length and ovulatory regularity are primary criteria in Rotterdam PCOS screening.</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Cycle Regularity Pattern</label>
                <select
                  id="select-cycle-regularity"
                  value={cycleData.regularity}
                  onChange={e => setCycleData({ ...cycleData, regularity: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                >
                  <option value="regular">Regular (24 to 35 days, predictable)</option>
                  <option value="somewhat_irregular">Somewhat Irregular (varies by 5 to 10 days)</option>
                  <option value="very_irregular">Very Irregular (&gt; 35 days or highly unpredictable)</option>
                  <option value="absent_amenorrhea">Absent / Amenorrhea (no period for 3+ months)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Typical Cycle Length (days)</label>
                <input
                  id="input-cycle-length"
                  type="number"
                  min={15}
                  max={120}
                  value={cycleData.cycleLengthDays}
                  onChange={e => setCycleData({ ...cycleData, cycleLengthDays: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Last Period Start Date</label>
                <input
                  id="input-last-period-date"
                  type="date"
                  value={cycleData.lastPeriodDate}
                  onChange={e => setCycleData({ ...cycleData, lastPeriodDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Missed Cycles in Past 12 Months</label>
                <input
                  id="input-missed-cycles"
                  type="number"
                  min={0}
                  max={12}
                  value={cycleData.missedPeriodsPastYear}
                  onChange={e => setCycleData({ ...cycleData, missedPeriodsPastYear: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Flow Intensity</label>
                <select
                  id="select-flow-intensity"
                  value={cycleData.flowIntensity}
                  onChange={e => setCycleData({ ...cycleData, flowIntensity: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                >
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="heavy">Heavy</option>
                  <option value="very_heavy_clots">Very Heavy (with clots)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Menstrual Pain Level (Dysmenorrhea)</label>
                <select
                  id="select-pain-level"
                  value={cycleData.painLevel}
                  onChange={e => setCycleData({ ...cycleData, painLevel: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                >
                  <option value="none">None</option>
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 3: Hormone & Lab Information (Optional) */}
        {/* ========================================================= */}
        {currentStep === 3 && (
          <div id="step-3-lab-info" className="space-y-6 animate-in fade-in">
            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-purple-950 flex items-start gap-2">
              <TestTubes size={18} className="text-purple-700 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block">Optional Laboratory Biomarkers:</strong>
                <span>
                  Enter recent bloodwork values if available. If you don't have lab results yet, you may leave these blank—our engine will calculate risk based on clinical markers.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex justify-between">
                  <span>Luteinizing Hormone (LH) (mIU/mL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Optional</span>
                </label>
                <input
                  id="input-lh"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 12.5"
                  value={hormoneData.lh ?? ''}
                  onChange={e => setHormoneData({ ...hormoneData, lh: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex justify-between">
                  <span>Follicle-Stimulating Hormone (FSH) (mIU/mL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Optional</span>
                </label>
                <input
                  id="input-fsh"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 5.2"
                  value={hormoneData.fsh ?? ''}
                  onChange={e => setHormoneData({ ...hormoneData, fsh: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-600">Calculated LH / FSH Ratio:</span>
                  <span className="font-mono font-bold text-slate-900">
                    {hormoneData.lhFshRatio ? `${hormoneData.lhFshRatio} : 1` : 'Enter both LH & FSH to compute'}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex justify-between">
                  <span>Total Testosterone (ng/dL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Ref: &lt; 45 ng/dL</span>
                </label>
                <input
                  id="input-testosterone"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 54.0"
                  value={hormoneData.totalTestosterone ?? ''}
                  onChange={e => setHormoneData({ ...hormoneData, totalTestosterone: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex justify-between">
                  <span>Fasting Insulin (uIU/mL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Ref: &lt; 12 uIU/mL</span>
                </label>
                <input
                  id="input-fasting-insulin"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 15.0"
                  value={hormoneData.fastingInsulin ?? ''}
                  onChange={e => setHormoneData({ ...hormoneData, fastingInsulin: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex justify-between">
                  <span>Anti-Müllerian Hormone (AMH) (ng/mL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Optional</span>
                </label>
                <input
                  id="input-amh"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 5.5"
                  value={hormoneData.amh ?? ''}
                  onChange={e => setHormoneData({ ...hormoneData, amh: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex justify-between">
                  <span>Fasting Glucose (mg/dL)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Optional</span>
                </label>
                <input
                  id="input-fasting-glucose"
                  type="number"
                  placeholder="e.g. 95"
                  value={hormoneData.fastingGlucose ?? ''}
                  onChange={e => setHormoneData({ ...hormoneData, fastingGlucose: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 4: Symptoms Checkboxes */}
        {/* ========================================================= */}
        {currentStep === 4 && (
          <div id="step-4-symptoms-info" className="space-y-6 animate-in fade-in">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
              Select all physical and dermatological indicators you frequently experience:
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'excessHairGrowthHirsutism', label: 'Excess facial or body hair growth (Hirsutism)', desc: 'Upper lip, chin, chest, or abdomen' },
                { id: 'acneCysticOrAdult', label: 'Persistent cystic or adult acne', desc: 'Along jawline, cheeks, or upper back' },
                { id: 'hairThinningScalp', label: 'Scalp hair thinning / shedding', desc: 'Crown or frontal hairline thinning' },
                { id: 'skinDarkeningAcanthosis', label: 'Skin darkening (Acanthosis Nigricans)', desc: 'Velvety dark patches on neck or skin folds' },
                { id: 'skinTags', label: 'Skin tags', desc: 'Small benign growths on neck or armpits' },
                { id: 'unexplainedWeightGain', label: 'Unexplained weight gain', desc: 'Sudden or disproportionate abdominal distribution' },
                { id: 'difficultyLosingWeight', label: 'Difficulty losing weight', desc: 'Persistent despite standard exercise and caloric balance' },
                { id: 'severeFatigue', label: 'Severe fatigue / post-meal crashes', desc: 'Heavy energy drops, especially after carbohydrate meals' },
                { id: 'moodSwingsAnxiety', label: 'Mood swings or anxiety', desc: 'Heightened premenstrual irritability or depressive dips' },
                { id: 'sleepApneaOrSnoring', label: 'Sleep apnea, snoring, or daytime somnolence', desc: 'Waking gasping or unrested' },
              ].map(item => (
                <label
                  key={item.id}
                  id={`symptom-toggle-${item.id}`}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition ${
                    (symptoms as any)[item.id]
                      ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 shadow-2xs'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={(symptoms as any)[item.id]}
                    onChange={e => setSymptoms({ ...symptoms, [item.id]: e.target.checked })}
                    className="mt-1 w-4 h-4 rounded-sm border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold block">{item.label}</span>
                    <span className="text-[11px] text-slate-500">{item.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 5: Lifestyle Pacing */}
        {/* ========================================================= */}
        {currentStep === 5 && (
          <div id="step-5-lifestyle-info" className="space-y-6 animate-in fade-in">
            <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100 text-xs text-teal-950 flex items-center gap-2">
              <Heart size={16} className="text-teal-600 shrink-0" />
              <span>Lifestyle factors such as circadian sleep and stress regulate cortisol and hypothalamic-pituitary-ovarian axis signaling.</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Average Nightly Sleep (hours)</label>
                <input
                  id="input-sleep-hours"
                  type="number"
                  min={3}
                  max={14}
                  value={lifestyleData.sleepHours}
                  onChange={e => setLifestyleData({ ...lifestyleData, sleepHours: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Daily Stress Level</label>
                <select
                  id="select-stress-level"
                  value={lifestyleData.stressLevel}
                  onChange={e => setLifestyleData({ ...lifestyleData, stressLevel: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                >
                  <option value="low">Low (relaxed, balanced)</option>
                  <option value="moderate">Moderate (manageable daily work)</option>
                  <option value="high">High (frequent tension/overwhelm)</option>
                  <option value="severe">Severe (chronic burnout or severe anxiety)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Physical Activity Level</label>
                <select
                  id="select-activity-level"
                  value={lifestyleData.physicalActivityLevel}
                  onChange={e => setLifestyleData({ ...lifestyleData, physicalActivityLevel: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                >
                  <option value="sedentary">Sedentary (mostly sitting)</option>
                  <option value="light">Light (1-2 days walking/light movement)</option>
                  <option value="moderate">Moderate (3-4 days exercise/strength training)</option>
                  <option value="vigorous">Vigorous (5+ days intense athletic training)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Dietary Pattern</label>
                <select
                  id="select-diet-pattern"
                  value={lifestyleData.dietPattern}
                  onChange={e => setLifestyleData({ ...lifestyleData, dietPattern: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-emerald-600"
                >
                  <option value="balanced">Balanced (protein, vegetables, whole grains)</option>
                  <option value="high_carb_sugar">High-Glycemic / Refined Sugars</option>
                  <option value="irregular_meals">Irregular / Frequent Skipped Meals</option>
                  <option value="plant_based">Plant-Based / Vegetarian</option>
                  <option value="other">Other / Keto / Low Carb</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          <button
            id="btn-assessment-prev-step"
            onClick={handlePrevStep}
            disabled={currentStep === 1 || isSubmitting}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 transition cursor-pointer ${
              currentStep === 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-50'
            }`}
          >
            <ChevronLeft size={16} />
            <span>Previous Step</span>
          </button>

          {currentStep < 5 ? (
            <button
              id="btn-assessment-next-step"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <span>Next Section</span>
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              id="btn-assessment-submit"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Evaluating Clinical Rules & AI Insights...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>Submit Assessment</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
