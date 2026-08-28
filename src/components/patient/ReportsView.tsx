import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Assessment, ReportRecord } from '../../types';
import { RiskBadge } from '../common/RiskBadge';
import { LoadingState } from '../common/LoadingState';
import { generatePCOSPDFReport } from '../../services/pdfReportGenerator';
import { FileText, FileDown, Eye, Calendar, Sparkles, X, CheckCircle2 } from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadReports() {
      if (!user) return;
      try {
        setIsLoading(true);
        const [repRes, asmRes] = await Promise.all([
          api.getReports(user.id),
          api.getAssessments(user.id),
        ]);
        setReports(repRes.reports);
        setAssessments(asmRes.assessments);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadReports();
  }, [user]);

  const handleDownloadPDF = (assessmentId: string) => {
    const matched = assessments.find(a => a.id === assessmentId);
    if (matched) {
      generatePCOSPDFReport(matched);
    } else {
      alert('Assessment details not found.');
    }
  };

  const handleViewDetails = (assessmentId: string) => {
    const matched = assessments.find(a => a.id === assessmentId);
    if (matched) {
      setSelectedAssessment(matched);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading your health dossiers & reports..." />;
  }

  return (
    <div id="patient-reports-view" className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold">
          <FileText size={14} />
          <span>Patient Health Records Repository</span>
        </div>
        <h2 className="text-2xl font-bold font-display text-slate-900">Health Screening Reports</h2>
        <p className="text-xs text-slate-500">
          Access your historical deterministic screening assessments, endocrine lab evaluations, and exportable PDF dossiers.
        </p>
      </div>

      {/* Reports Table / Card List */}
      {reports.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-xs">
          No reports generated yet. Complete a screening assessment to create your first report.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map(report => {
            const asm = assessments.find(a => a.id === report.assessmentId);
            return (
              <div
                key={report.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <RiskBadge category={report.riskCategory} score={asm?.screeningResult?.riskScore} size="sm" />
                    <span className="text-xs font-mono text-slate-400">ID: {report.id}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 font-display">
                    {report.title}
                  </h3>

                  <p className="text-xs text-slate-500 max-w-xl">
                    {report.summary}
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {report.assessmentDate}
                    </span>
                    <span>•</span>
                    <span>Patient: {report.patientName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    id={`btn-view-report-${report.id}`}
                    onClick={() => handleViewDetails(report.assessmentId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Eye size={14} />
                    <span>View Dossier</span>
                  </button>

                  <button
                    id={`btn-pdf-download-${report.id}`}
                    onClick={() => handleDownloadPDF(report.assessmentId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    <FileDown size={14} />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Dossier Modal */}
      {selectedAssessment && (
        <div
          id="modal-report-dossier"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <RiskBadge category={selectedAssessment.screeningResult.riskCategory} score={selectedAssessment.screeningResult.riskScore} />
                  <span className="text-xs text-slate-400 font-mono">Date: {selectedAssessment.assessmentDate}</span>
                </div>
                <h3 className="text-xl font-bold font-display text-slate-900">
                  Clinical Screening Dossier
                </h3>
                <p className="text-xs text-slate-500">
                  Patient: {selectedAssessment.patientName} • Age {selectedAssessment.age} • BMI {selectedAssessment.bmi} kg/m²
                </p>
              </div>

              <button
                onClick={() => setSelectedAssessment(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Pattern & Score Breakdown */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Identified Symptom Pattern</span>
              <p className="text-sm font-bold text-slate-800">{selectedAssessment.screeningResult.dominantPattern}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{selectedAssessment.screeningResult.patternDescription}</p>
            </div>

            {/* Labs if entered */}
            {selectedAssessment.hormoneData && Object.keys(selectedAssessment.hormoneData).length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Hormone Biomarkers Logged</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {selectedAssessment.hormoneData.lh && (
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] text-slate-400 block">LH</span>
                      <span className="font-mono font-bold text-slate-800">{selectedAssessment.hormoneData.lh} mIU/mL</span>
                    </div>
                  )}
                  {selectedAssessment.hormoneData.fsh && (
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] text-slate-400 block">FSH</span>
                      <span className="font-mono font-bold text-slate-800">{selectedAssessment.hormoneData.fsh} mIU/mL</span>
                    </div>
                  )}
                  {selectedAssessment.hormoneData.lhFshRatio && (
                    <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200">
                      <span className="text-[10px] text-purple-700 block font-semibold">LH/FSH Ratio</span>
                      <span className="font-mono font-bold text-purple-900">{selectedAssessment.hormoneData.lhFshRatio} : 1</span>
                    </div>
                  )}
                  {selectedAssessment.hormoneData.totalTestosterone && (
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] text-slate-400 block">Testosterone</span>
                      <span className="font-mono font-bold text-slate-800">{selectedAssessment.hormoneData.totalTestosterone} ng/dL</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* AI Explanation in modal */}
            {selectedAssessment.aiExplanation && (
              <div className="p-5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-purple-700" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900">
                    AI Health Explanation & Doctor Questions
                  </h4>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {selectedAssessment.aiExplanation.summary}
                </p>
                <div className="space-y-1 pt-1">
                  <span className="text-[11px] font-bold text-purple-900">Discussion Questions:</span>
                  <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                    {selectedAssessment.aiExplanation.questionsForDoctor.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedAssessment(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>

              <button
                onClick={() => generatePCOSPDFReport(selectedAssessment)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shadow-sm"
              >
                <FileDown size={15} />
                <span>Export PDF Dossier</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
