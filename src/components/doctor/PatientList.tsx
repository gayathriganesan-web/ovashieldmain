import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { LoadingState } from '../common/LoadingState';
import { RiskBadge } from '../common/RiskBadge';
import { Users, Search, Filter, ArrowUpDown, ChevronRight, Sparkles, FileText, Calendar } from 'lucide-react';

interface PatientListProps {
  onSelectPatient: (patientId: string) => void;
  onOpenClinicalSummary?: (patientId: string) => void;
}

export const PatientList: React.FC<PatientListProps> = ({ onSelectPatient, onOpenClinicalSummary }) => {
  const [patients, setPatients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadPatients() {
      try {
        setIsLoading(true);
        const res = await api.getPatients();
        setPatients(res.patients);
      } catch (err) {
        console.error('Failed to load patients:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPatients();
  }, []);

  const filteredPatients = patients.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.dominantPattern && p.dominantPattern.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRisk = riskFilter === 'All' || p.riskCategory === riskFilter;

    return matchesSearch && matchesRisk;
  });

  if (isLoading) {
    return <LoadingState message="Loading patient records..." />;
  }

  return (
    <div id="doctor-patient-list-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
            <Users size={14} />
            <span>Clinical Patient Registry</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-slate-900">Patients Under Monitoring</h2>
          <p className="text-xs text-slate-500">
            Search, filter, and review longitudinal screening dossiers and cycle indicators.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-60">
            <Search size={15} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by patient name..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-emerald-600 focus:bg-white"
            />
          </div>

          <select
            value={riskFilter}
            onChange={e => setRiskFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer focus:outline-emerald-600"
          >
            <option value="All">All Risk Profiles</option>
            <option value="High">High Risk</option>
            <option value="Moderate">Moderate Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>
      </div>

      {/* Patient Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Patient Profile</th>
                <th className="py-3.5 px-4">Age / BMI</th>
                <th className="py-3.5 px-4">Screening Risk</th>
                <th className="py-3.5 px-4">Cycle Pattern</th>
                <th className="py-3.5 px-4">Last Assessment</th>
                <th className="py-3.5 px-4">Clinical Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.map(patient => (
                <tr key={patient.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={patient.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'}
                        alt={patient.name}
                        className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200"
                      />
                      <div>
                        <div className="font-bold text-slate-900">{patient.name}</div>
                        <div className="text-[11px] text-slate-400">{patient.email}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4 text-slate-700">
                    <div className="font-semibold">{patient.age} yrs</div>
                    <div className="text-[11px] text-slate-400">BMI {patient.bmi} kg/m²</div>
                  </td>

                  <td className="py-4 px-4">
                    <RiskBadge category={patient.riskCategory} score={patient.riskScore} size="sm" />
                    <div className="text-[10px] text-slate-400 mt-0.5 max-w-[140px] truncate" title={patient.dominantPattern}>
                      {patient.dominantPattern}
                    </div>
                  </td>

                  <td className="py-4 px-4 text-slate-700 capitalize">
                    <span className="font-semibold">{patient.cyclePattern?.replace(/_/g, ' ') || 'Unknown'}</span>
                    <div className="text-[10px] text-slate-400">{patient.cycleCount} logged cycles</div>
                  </td>

                  <td className="py-4 px-4 text-slate-500 font-mono text-[11px]">
                    {patient.lastAssessmentDate}
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        patient.status === 'Requires Review'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {patient.status}
                    </span>
                  </td>

                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        id={`btn-open-patient-${patient.id}`}
                        onClick={() => onSelectPatient(patient.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition cursor-pointer shadow-2xs"
                      >
                        View Dossier
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
