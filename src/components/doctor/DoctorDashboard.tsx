import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LoadingState } from '../common/LoadingState';
import { RiskBadge } from '../common/RiskBadge';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import {
  Users,
  ShieldAlert,
  CalendarCheck,
  Activity,
  ArrowRight,
  TrendingUp,
  FileText,
  AlertTriangle,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

interface DoctorDashboardProps {
  onSelectPatient: (patientId: string) => void;
  onNavigate: (tab: string) => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ onSelectPatient, onNavigate }) => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadDoctorData() {
      try {
        setIsLoading(true);
        const [patRes, aptRes] = await Promise.all([
          api.getPatients(),
          api.getAppointments({ doctorId: user?.id || 'usr_doc_1' }),
        ]);
        setPatients(patRes.patients);
        setAppointments(aptRes.appointments);
      } catch (err) {
        console.error('Failed to load doctor dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDoctorData();
  }, [user]);

  if (isLoading) {
    return <LoadingState message="Loading clinical patient roster & metrics..." />;
  }

  const highRiskCount = patients.filter(p => p.riskCategory === 'High').length;
  const modRiskCount = patients.filter(p => p.riskCategory === 'Moderate').length;
  const lowRiskCount = patients.filter(p => p.riskCategory === 'Low').length;

  const riskPieData = [
    { name: 'High Risk', value: highRiskCount, color: '#f43f5e' },
    { name: 'Moderate Risk', value: modRiskCount, color: '#f59e0b' },
    { name: 'Low Risk', value: lowRiskCount, color: '#10b981' },
  ];

  const scoreBarData = patients.map(p => ({
    name: p.name.split(' ')[0],
    score: p.riskScore || 0,
    risk: p.riskCategory,
  }));

  const highRiskPatients = patients.filter(p => p.riskCategory === 'High');

  return (
    <div id="doctor-dashboard-view" className="space-y-6 max-w-7xl mx-auto">
      {/* Doctor Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg shadow-emerald-950/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold backdrop-blur-md">
            <Activity size={14} />
            <span>Reproductive Endocrinology Clinical Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">
            Doctor Workspace — {user?.name || 'Dr. Elena Vance'}
          </h1>
          <p className="text-emerald-100/80 text-xs sm:text-sm">
            Monitor screening risk profiles, review endocrine laboratory ratios, and triage high-risk patient cohorts.
          </p>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            id="doctor-btn-all-patients"
            onClick={() => onNavigate('patients')}
            className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-xs hover:bg-emerald-50 transition shadow-sm cursor-pointer"
          >
            Open Patient Roster
          </button>
        </div>
      </div>

      <DisclaimerBanner variant="info" />

      {/* 4 Core Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Monitored</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Users size={16} />
            </div>
          </div>
          <div className="text-3xl font-bold font-display text-slate-900 mt-2">{patients.length}</div>
          <p className="text-xs text-slate-500 mt-1">Active patients under screening</p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">High Risk Cohort</span>
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <ShieldAlert size={16} />
            </div>
          </div>
          <div className="text-3xl font-bold font-display text-rose-700 mt-2">{highRiskCount}</div>
          <p className="text-xs text-rose-600 font-medium mt-1">Score &gt;= 65 • Requires clinical review</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Moderate Risk</span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle size={16} />
            </div>
          </div>
          <div className="text-3xl font-bold font-display text-amber-700 mt-2">{modRiskCount}</div>
          <p className="text-xs text-amber-600 mt-1">Score 30 - 64 • Lifestyle monitoring</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Consultations</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <CalendarCheck size={16} />
            </div>
          </div>
          <div className="text-3xl font-bold font-display text-slate-900 mt-2">{appointments.length}</div>
          <p className="text-xs text-slate-500 mt-1">Upcoming specialist appointments</p>
        </div>
      </div>

      {/* Analytical Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Donut */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 font-display">Patient Risk Stratification</h3>
            <span className="text-[11px] font-bold text-slate-400 uppercase">Consensus Criteria</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-6 text-xs pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span>High Risk ({highRiskCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span>Moderate ({modRiskCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span>Low ({lowRiskCount})</span>
            </div>
          </div>
        </div>

        {/* Screening Score Distribution Bar Chart */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 font-display">Screening Scores Across Patients</h3>
            <span className="text-[11px] font-mono text-slate-400">Score Range (0-100)</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[11px] text-slate-400 text-center pt-2 border-t border-slate-100">
            Scores evaluated deterministically using cycle irregularity, hyperandrogenism & lab markers.
          </div>
        </div>
      </div>

      {/* High-Risk Patient Alert Table */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-display flex items-center gap-2">
              <ShieldAlert size={18} className="text-rose-600" />
              High-Risk Alert Queue
            </h3>
            <p className="text-xs text-slate-500">Patients requiring diagnostic review or consultation</p>
          </div>

          <button
            onClick={() => onNavigate('patients')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
          >
            <span>View All Patients</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Patient</th>
                <th className="py-2.5 px-3">Age / BMI</th>
                <th className="py-2.5 px-3">Risk Level</th>
                <th className="py-2.5 px-3">Identified Pattern</th>
                <th className="py-2.5 px-3">Last Screened</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {highRiskPatients.map(patient => (
                <tr key={patient.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{patient.name}</div>
                    <div className="text-[11px] text-slate-400">{patient.email}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">
                    {patient.age} yrs • BMI {patient.bmi}
                  </td>
                  <td className="py-3 px-3">
                    <RiskBadge category={patient.riskCategory} score={patient.riskScore} size="sm" />
                  </td>
                  <td className="py-3 px-3 text-slate-700 max-w-xs truncate" title={patient.dominantPattern}>
                    {patient.dominantPattern}
                  </td>
                  <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                    {patient.lastAssessmentDate}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      id={`doctor-view-dossier-${patient.id}`}
                      onClick={() => onSelectPatient(patient.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[11px] transition cursor-pointer"
                    >
                      Open Dossier
                    </button>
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
