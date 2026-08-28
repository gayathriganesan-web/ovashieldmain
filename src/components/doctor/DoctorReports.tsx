import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Assessment, ReportRecord } from '../../types';
import { RiskBadge } from '../common/RiskBadge';
import { LoadingState } from '../common/LoadingState';
import { generatePCOSPDFReport } from '../../services/pdfReportGenerator';
import { FileText, FileDown, Search, Filter, Eye, Calendar, X } from 'lucide-react';

export const DoctorReports: React.FC = () => {
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadReports() {
      try {
        setIsLoading(true);
        const [repRes, asmRes] = await Promise.all([api.getReports(), api.getAssessments()]);
        setReports(repRes.reports);
        setAssessments(asmRes.assessments);
      } catch (err) {
        console.error('Failed to load doctor reports:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadReports();
  }, []);

  const filteredReports = reports.filter(
    r =>
      r.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.riskCategory.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return <LoadingState message="Loading patient screening dossiers..." />;
  }

  return (
    <div id="doctor-reports-view" className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
            <FileText size={14} />
            <span>Clinical Screening Repository</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-slate-900">Patient Screening Reports</h2>
          <p className="text-xs text-slate-500">
            Review and export clinical screening reports with laboratory ratios and symptom scoring.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient or risk..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-emerald-600 focus:bg-white"
          />
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.map(report => {
          const asm = assessments.find(a => a.id === report.assessmentId);
          return (
            <div
              key={report.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <RiskBadge category={report.riskCategory} score={asm?.screeningResult?.riskScore} size="sm" />
                  <span className="text-xs font-bold text-slate-900">{report.patientName}</span>
                  <span className="text-xs font-mono text-slate-400">({report.id})</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 font-display">{report.title}</h3>
                <p className="text-xs text-slate-500 max-w-2xl">{report.summary}</p>

                <div className="flex items-center gap-4 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {report.assessmentDate}
                  </span>
                  <span>•</span>
                  <span>Generated: {new Date(report.generatedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  id={`btn-doctor-view-report-${report.id}`}
                  onClick={() => asm && setSelectedAssessment(asm)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Eye size={14} />
                  <span>Preview</span>
                </button>

                <button
                  id={`btn-doctor-pdf-${report.id}`}
                  onClick={() => asm && generatePCOSPDFReport(asm)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <FileDown size={14} />
                  <span>Export PDF</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Preview */}
      {selectedAssessment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold font-display text-slate-900">
                  Clinical Screening Report: {selectedAssessment.patientName}
                </h3>
                <p className="text-xs text-slate-500">Date: {selectedAssessment.assessmentDate}</p>
              </div>
              <button onClick={() => setSelectedAssessment(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-slate-800">Dominant Profile:</span>
                <p className="text-slate-600">{selectedAssessment.screeningResult.dominantPattern}</p>
                <p className="text-[11px] text-slate-500">{selectedAssessment.screeningResult.patternDescription}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Score</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{selectedAssessment.screeningResult.riskScore} / 100</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">BMI</span>
                  <span className="font-bold text-slate-900 text-sm font-mono">{selectedAssessment.bmi} kg/m²</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Risk Category</span>
                  <span className="font-bold text-emerald-700 text-sm">{selectedAssessment.screeningResult.riskCategory}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedAssessment(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => generatePCOSPDFReport(selectedAssessment)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs"
              >
                <FileDown size={14} />
                <span>Export PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
