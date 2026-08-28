import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Assessment, CycleEntry, PatientProfile, User } from '../../types';
import { LoadingState } from '../common/LoadingState';
import { RiskBadge } from '../common/RiskBadge';
import { generatePCOSPDFReport } from '../../services/pdfReportGenerator';
import {
  User as UserIcon,
  ChevronLeft,
  FileDown,
  Sparkles,
  Calendar,
  TestTubes,
  Activity,
  Heart,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface PatientDetailProfileProps {
  patientId: string;
  onBack: () => void;
}

export const PatientDetailProfile: React.FC<PatientDetailProfileProps> = ({ patientId, onBack }) => {
  const [patientData, setPatientData] = useState<{
    user: User;
    profile: PatientProfile | null;
    assessments: Assessment[];
    cycles: CycleEntry[];
    latestAssessment: Assessment | null;
  } | null>(null);
  const [clinicalSummary, setClinicalSummary] = useState<{
    summary: string;
    differentialConsiderations: string[];
    suggestedNextSteps: string[];
    safetyLabel: string;
    generatedAt: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        const res = await api.getPatientDetail(patientId);
        setPatientData(res);
      } catch (err) {
        console.error('Failed to load patient dossier:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [patientId]);

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const res = await api.generateDoctorSummary(patientId);
      setClinicalSummary(res.clinicalSummary);
    } catch (err) {
      console.error('Failed to generate clinical summary:', err);
      alert('Failed to generate AI clinical summary.');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  if (isLoading || !patientData) {
    return <LoadingState message="Loading patient clinical dossier..." />;
  }

  const { user, profile, latestAssessment, cycles } = patientData;
  const labs = latestAssessment?.hormoneData || {};

  return (
    <div id="patient-detail-dossier" className="space-y-6 max-w-6xl mx-auto">
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between">
        <button
          id="btn-back-patient-list"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer shadow-2xs"
        >
          <ChevronLeft size={16} />
          <span>Back to Patient Roster</span>
        </button>

        <div className="flex items-center gap-2">
          {latestAssessment && (
            <button
              id="btn-export-dossier-pdf"
              onClick={() => generatePCOSPDFReport(latestAssessment)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <FileDown size={15} />
              <span>Export PDF Dossier</span>
            </button>
          )}
        </div>
      </div>

      {/* Patient Dossier Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120'}
            alt={user.name}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-500/30 shadow-sm"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h2 className="text-2xl font-bold font-display text-slate-900">{user.name}</h2>
              <RiskBadge
                category={latestAssessment?.screeningResult.riskCategory || 'Moderate'}
                score={latestAssessment?.screeningResult.riskScore}
                size="md"
              />
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>Age: <strong className="text-slate-800">{profile?.age || latestAssessment?.age || 26} yrs</strong></span>
              <span>•</span>
              <span>Height: <strong className="text-slate-800">{profile?.heightCm || 165} cm</strong></span>
              <span>•</span>
              <span>Weight: <strong className="text-slate-800">{profile?.weightKg || 68} kg</strong></span>
              <span>•</span>
              <span>BMI: <strong className="text-slate-800">{profile?.bmi || 24.9} ({profile?.bmiCategory || 'Normal'})</strong></span>
            </div>
          </div>
        </div>

        <div className="shrink-0 text-left sm:text-right text-xs text-slate-500 space-y-1">
          <div>Patient ID: <span className="font-mono font-bold text-slate-900">{user.id}</span></div>
          <div>Last Assessment: <span className="font-semibold text-slate-800">{latestAssessment?.assessmentDate || 'None'}</span></div>
          <div>Total Cycles Logged: <span className="font-semibold text-slate-800">{cycles.length}</span></div>
        </div>
      </div>

      {/* AI Clinical Summary Generator for Doctor */}
      <div className="rounded-3xl border border-purple-200/90 bg-gradient-to-br from-purple-50/70 via-white to-purple-50/30 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-purple-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold">
              <Sparkles size={13} className="text-purple-600" />
              <span>Physician Decision Support Tool</span>
            </div>
            <h3 className="text-lg font-bold font-display text-purple-950">
              AI Clinical Briefing & Differential Considerations
            </h3>
            <p className="text-xs text-slate-600">
              Synthesizes patient's reported menstrual history, clinical hyperandrogenism markers, and endocrine ratios.
            </p>
          </div>

          <button
            id="btn-generate-physician-summary"
            onClick={handleGenerateSummary}
            disabled={isGeneratingSummary}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md shadow-purple-700/20 transition cursor-pointer shrink-0"
          >
            {isGeneratingSummary ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Generating Clinical Synthesis...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Generate Clinical Summary</span>
              </>
            )}
          </button>
        </div>

        {clinicalSummary ? (
          <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed animate-in fade-in">
            <p className="font-medium text-slate-900 bg-white/80 p-4 rounded-2xl border border-purple-100 shadow-2xs">
              {clinicalSummary.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                  <Activity size={14} className="text-purple-600" />
                  Differential Diagnoses to Evaluate:
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                  {clinicalSummary.differentialConsiderations.map((item, i) => (
                    <li key={i} className="font-medium">{item}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                  <CheckCircle size={14} className="text-emerald-600" />
                  Suggested Next Diagnostic Steps:
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                  {clinicalSummary.suggestedNextSteps.map((item, i) => (
                    <li key={i} className="font-medium">{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 italic pt-1">
              {clinicalSummary.safetyLabel}
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white/60 border border-dashed border-purple-200 text-center text-xs text-slate-500">
            Click "Generate Clinical Summary" to produce an AI-assisted diagnostic overview for this patient.
          </div>
        )}
      </div>

      {/* Clinical Panels: Laboratory Ratios & Screening Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Endocrine Biomarkers Table */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold font-display text-slate-900 flex items-center gap-2">
              <TestTubes size={16} className="text-purple-600" />
              Endocrine & Metabolic Labs
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Reference Ranges</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 uppercase font-bold text-[10px] border-b border-slate-100">
                <tr>
                  <th className="py-2">Marker</th>
                  <th className="py-2">Value</th>
                  <th className="py-2">Reference</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 font-bold">LH / FSH Ratio</td>
                  <td className="py-2.5 font-mono font-bold text-slate-900">{labs.lhFshRatio ? `${labs.lhFshRatio}:1` : '—'}</td>
                  <td className="py-2.5 text-slate-500">&lt; 2.0 : 1</td>
                  <td className="py-2.5 text-right">
                    {labs.lhFshRatio && labs.lhFshRatio > 2 ? (
                      <span className="text-rose-600 font-bold">Elevated</span>
                    ) : (
                      <span className="text-slate-400">Normal / N/A</span>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">Luteinizing Hormone (LH)</td>
                  <td className="py-2.5 font-mono">{labs.lh ? `${labs.lh} mIU/mL` : '—'}</td>
                  <td className="py-2.5 text-slate-500">2 – 10 mIU/mL</td>
                  <td className="py-2.5 text-right">
                    {labs.lh && labs.lh > 10 ? <span className="text-rose-600 font-bold">High</span> : <span className="text-slate-400">Normal</span>}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">Follicle-Stimulating (FSH)</td>
                  <td className="py-2.5 font-mono">{labs.fsh ? `${labs.fsh} mIU/mL` : '—'}</td>
                  <td className="py-2.5 text-slate-500">3 – 10 mIU/mL</td>
                  <td className="py-2.5 text-right"><span className="text-slate-400">Normal</span></td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">Total Testosterone</td>
                  <td className="py-2.5 font-mono">{labs.totalTestosterone ? `${labs.totalTestosterone} ng/dL` : '—'}</td>
                  <td className="py-2.5 text-slate-500">&lt; 45 ng/dL</td>
                  <td className="py-2.5 text-right">
                    {labs.totalTestosterone && labs.totalTestosterone > 45 ? <span className="text-rose-600 font-bold">Elevated</span> : <span className="text-slate-400">Normal</span>}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">Fasting Insulin</td>
                  <td className="py-2.5 font-mono">{labs.fastingInsulin ? `${labs.fastingInsulin} uIU/mL` : '—'}</td>
                  <td className="py-2.5 text-slate-500">&lt; 12 uIU/mL</td>
                  <td className="py-2.5 text-right">
                    {labs.fastingInsulin && labs.fastingInsulin > 12 ? <span className="text-rose-600 font-bold">Insulin Resistant</span> : <span className="text-slate-400">Normal</span>}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">Anti-Müllerian Hormone (AMH)</td>
                  <td className="py-2.5 font-mono">{labs.amh ? `${labs.amh} ng/mL` : '—'}</td>
                  <td className="py-2.5 text-slate-500">1.0 – 4.0 ng/mL</td>
                  <td className="py-2.5 text-right">
                    {labs.amh && labs.amh > 4.5 ? <span className="text-amber-600 font-bold">Follicular Density</span> : <span className="text-slate-400">Normal</span>}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Screening Score Breakdown */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold font-display text-slate-900 flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600" />
                Screening Score Breakdown
              </h3>
              <span className="font-mono font-bold text-slate-900">
                {latestAssessment?.screeningResult.riskScore || 0} / 100
              </span>
            </div>

            {latestAssessment?.screeningResult ? (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Menstrual Irregularity (Max 30)</span>
                    <span className="font-mono font-bold">{latestAssessment.screeningResult.breakdown.cycleScore} pts</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${(latestAssessment.screeningResult.breakdown.cycleScore / 30) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Clinical Symptoms & Hirsutism (Max 30)</span>
                    <span className="font-mono font-bold">{latestAssessment.screeningResult.breakdown.symptomScore} pts</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-600 rounded-full"
                      style={{ width: `${(latestAssessment.screeningResult.breakdown.symptomScore / 30) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Hormone Laboratory Biomarkers (Max 20)</span>
                    <span className="font-mono font-bold">{latestAssessment.screeningResult.breakdown.labScore} pts</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full"
                      style={{ width: `${(latestAssessment.screeningResult.breakdown.labScore / 20) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>BMI & Metabolic Indicator (Max 10)</span>
                    <span className="font-mono font-bold">{latestAssessment.screeningResult.breakdown.bmiScore} pts</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${(latestAssessment.screeningResult.breakdown.bmiScore / 10) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Lifestyle & Sleep Pacing (Max 10)</span>
                    <span className="font-mono font-bold">{latestAssessment.screeningResult.breakdown.lifestyleScore} pts</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${(latestAssessment.screeningResult.breakdown.lifestyleScore / 10) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">No screening assessment available for this patient.</p>
            )}
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <strong className="text-slate-900 block mb-0.5">Rotterdam Screening Criteria:</strong>
            Fulfills {latestAssessment?.screeningResult.riskScore && latestAssessment.screeningResult.riskScore >= 65 ? 'multiple' : 'partial'} phenotype indicators including ovulatory pattern and androgenic signs.
          </div>
        </div>
      </div>
    </div>
  );
};
