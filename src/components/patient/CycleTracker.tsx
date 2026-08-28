import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { CycleEntry } from '../../types';
import { LoadingState } from '../common/LoadingState';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import {
  CalendarDays,
  Plus,
  Trash2,
  Edit3,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  TrendingUp,
  AlertCircle,
  Clock,
  Check,
  X,
} from 'lucide-react';

interface CycleTrackerProps {
  onNavigateToInsights?: () => void;
}

export const CycleTracker: React.FC<CycleTrackerProps> = ({ onNavigateToInsights }) => {
  const { user } = useAuth();
  const [cycles, setCycles] = useState<CycleEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showLogModal, setShowLogModal] = useState<boolean>(false);
  const [editingCycle, setEditingCycle] = useState<CycleEntry | null>(null);

  // Calendar State
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  // Form State for Log Modal
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(
    new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy' | 'very_heavy'>('medium');
  const [painRating, setPainRating] = useState<number>(3);
  const [notes, setNotes] = useState<string>('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['Cramps']);

  const symptomOptions = ['Cramps', 'Fatigue', 'Bloating', 'Headache', 'Acne Flare', 'Mood Swings', 'Lower Back Pain'];

  const loadCycles = async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const res = await api.getCycles(user.id);
      setCycles(res.cycles);
    } catch (err) {
      console.error('Failed to load cycles:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCycles();
  }, [user]);

  const handleOpenNew = () => {
    setEditingCycle(null);
    setStartDate(new Date().toISOString().split('T')[0]);
    setEndDate(new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setFlow('medium');
    setPainRating(3);
    setNotes('');
    setSelectedSymptoms(['Cramps']);
    setShowLogModal(true);
  };

  const handleEdit = (cycle: CycleEntry) => {
    setEditingCycle(cycle);
    setStartDate(cycle.startDate);
    setEndDate(cycle.endDate);
    setFlow(cycle.flow);
    setPainRating(cycle.painRating || 3);
    setNotes(cycle.notes || '');
    setSelectedSymptoms(cycle.symptomsNotes || []);
    setShowLogModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this logged cycle entry?')) return;
    try {
      await api.deleteCycle(id);
      setCycles(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      alert('Failed to delete cycle.');
    }
  };

  const handleSaveCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;

    try {
      if (editingCycle) {
        await api.updateCycle(editingCycle.id, {
          startDate,
          endDate,
          flow,
          painRating,
          notes,
          symptomsNotes: selectedSymptoms,
        });
      } else {
        await api.logCycle({
          patientId: user?.id || 'usr_pat_1',
          startDate,
          endDate,
          flow,
          painRating,
          notes,
          symptomsNotes: selectedSymptoms,
        });
      }
      setShowLogModal(false);
      await loadCycles();
    } catch (err) {
      alert('Failed to save cycle entry.');
    }
  };

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Compute Cycle Metrics
  const cycleLengths = cycles.filter(c => c.cycleLengthDays).map(c => c.cycleLengthDays as number);
  const avgCycleLength =
    cycleLengths.length > 0 ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length) : 28;

  const latestCycle = cycles[0] || null;

  let nextExpectedPeriod = 'Pending log';
  let fertileWindowStart: Date | null = null;
  let fertileWindowEnd: Date | null = null;

  if (latestCycle) {
    const lastStart = new Date(latestCycle.startDate);
    const nextStart = new Date(lastStart.getTime() + avgCycleLength * 24 * 60 * 60 * 1000);
    nextExpectedPeriod = nextStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    // Fertile window estimate: ovulation is typically ~14 days before next period
    const estOvulation = new Date(nextStart.getTime() - 14 * 24 * 60 * 60 * 1000);
    fertileWindowStart = new Date(estOvulation.getTime() - 4 * 24 * 60 * 60 * 1000);
    fertileWindowEnd = new Date(estOvulation.getTime() + 1 * 24 * 60 * 60 * 1000);
  }

  // Check if a day is in period or fertile window
  const getDayStatus = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const checkDate = new Date(year, month, day);

    // Period Check
    const inPeriod = cycles.some(c => {
      const s = new Date(c.startDate);
      const e = new Date(c.endDate);
      return checkDate >= s && checkDate <= e;
    });

    if (inPeriod) return 'period';

    // Fertile window check
    if (fertileWindowStart && fertileWindowEnd && checkDate >= fertileWindowStart && checkDate <= fertileWindowEnd) {
      return 'fertile';
    }

    return 'normal';
  };

  if (isLoading && cycles.length === 0) {
    return <LoadingState message="Loading menstrual cycle logs..." />;
  }

  return (
    <div id="cycle-tracker-view" className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
            <HeartPulse size={14} />
            <span>Menstrual Rhythm & Fertility Window</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-slate-900">Menstrual Cycle Tracker</h2>
          <p className="text-xs text-slate-500">
            Log start and end dates, flow variations, and symptoms to establish continuous cycle length trends.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onNavigateToInsights && (
            <button
              id="btn-nav-cycle-insights"
              onClick={onNavigateToInsights}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-semibold transition cursor-pointer"
            >
              <Sparkles size={14} className="text-purple-600" />
              <span>AI Cycle Insights</span>
            </button>
          )}
          <button
            id="btn-open-log-period"
            onClick={handleOpenNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Plus size={16} />
            <span>Log Period</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Average Cycle Length</span>
          <div className="text-2xl font-bold font-display text-slate-900 flex items-baseline gap-1">
            {avgCycleLength} <span className="text-xs text-slate-500 font-sans">days</span>
          </div>
          <p className="text-[11px] text-slate-500">Calculated across {cycles.length} logged records</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Last Period Start</span>
          <div className="text-xl font-bold text-slate-900">
            {latestCycle ? latestCycle.startDate : 'No entries'}
          </div>
          <p className="text-[11px] text-slate-500">Duration: {latestCycle?.durationDays || 0} days</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Estimated Next Period</span>
          <div className="text-xl font-bold text-rose-700 truncate">{nextExpectedPeriod}</div>
          <p className="text-[11px] text-slate-500">Rhythm forecast based on history</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Fertile Window Est.</span>
          <div className="text-base font-bold text-amber-700">
            {fertileWindowStart ? `${fertileWindowStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${fertileWindowEnd?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : 'Pending cycle'}
          </div>
          <p className="text-[11px] text-slate-500">Statistical estimate (not contraception)</p>
        </div>
      </div>

      {/* Calendar & History Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 font-display">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex items-center gap-1">
              <button
                id="btn-calendar-prev-month"
                onClick={prevMonth}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                id="btn-calendar-next-month"
                onClick={nextMonth}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Calendar Legend */}
          <div className="flex items-center gap-4 text-xs text-slate-600 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span>Period Days</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-300" />
              <span>Est. Fertile Window</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full border border-slate-300" />
              <span>Standard Days</span>
            </div>
          </div>

          {/* Days Header */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400 py-1">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium">
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="h-10 sm:h-12 rounded-xl bg-slate-50/50" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const status = getDayStatus(day);
              const isToday =
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              let style = 'bg-slate-50/80 text-slate-700 hover:bg-slate-100';
              if (status === 'period') {
                style = 'bg-rose-500 text-white font-bold shadow-xs shadow-rose-500/30';
              } else if (status === 'fertile') {
                style = 'bg-amber-100 text-amber-900 font-semibold border border-amber-300';
              }

              return (
                <div
                  key={`day-${day}`}
                  className={`h-10 sm:h-12 rounded-xl flex flex-col items-center justify-center transition cursor-default relative ${style} ${
                    isToday ? 'ring-2 ring-emerald-500 font-bold' : ''
                  }`}
                >
                  <span>{day}</span>
                  {status === 'period' && <span className="w-1 h-1 rounded-full bg-white mt-0.5" />}
                  {isToday && <span className="text-[8px] uppercase tracking-tighter -mt-0.5 opacity-80">Today</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Logged History List (1 Col) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 font-display flex items-center gap-2">
              <CalendarDays size={16} className="text-rose-500" />
              Logged Cycles History
            </h3>

            {cycles.length === 0 ? (
              <p className="text-xs text-slate-500">No cycles logged yet. Click "Log Period" to record your dates.</p>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {cycles.map(cycle => (
                  <div
                    key={cycle.id}
                    className="p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 bg-slate-50/60 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {cycle.startDate} → {cycle.endDate}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(cycle)}
                          className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          onClick={() => handleDelete(cycle.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-slate-500 text-[11px]">
                      <span>Duration: <strong className="text-slate-800">{cycle.durationDays} days</strong></span>
                      <span>Flow: <strong className="capitalize text-slate-800">{cycle.flow}</strong></span>
                      <span>Pain: <strong className="text-slate-800">{cycle.painRating}/10</strong></span>
                    </div>

                    {cycle.symptomsNotes && cycle.symptomsNotes.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {cycle.symptomsNotes.map((s, idx) => (
                          <span key={idx} className="px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] text-slate-600">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            id="btn-add-cycle-entry"
            onClick={handleOpenNew}
            className="w-full py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Plus size={14} />
            <span>Add New Cycle Record</span>
          </button>
        </div>
      </div>

      <DisclaimerBanner variant="info" />

      {/* Log / Edit Period Modal */}
      {showLogModal && (
        <div
          id="modal-log-period"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold font-display text-slate-900">
                {editingCycle ? 'Edit Menstrual Cycle Log' : 'Log Menstrual Cycle'}
              </h3>
              <button
                onClick={() => setShowLogModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCycle} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Period Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Period End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-emerald-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Flow Intensity</label>
                <select
                  value={flow}
                  onChange={e => setFlow(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-emerald-600"
                >
                  <option value="light">Light</option>
                  <option value="medium">Medium</option>
                  <option value="heavy">Heavy</option>
                  <option value="very_heavy">Very Heavy</option>
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-bold text-slate-700">
                  <span>Pain / Cramp Rating (1 to 10)</span>
                  <span className="font-mono text-emerald-700">{painRating} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={painRating}
                  onChange={e => setPainRating(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Symptoms Experienced</label>
                <div className="flex flex-wrap gap-1.5">
                  {symptomOptions.map(s => {
                    const isSelected = selectedSymptoms.includes(s);
                    return (
                      <button
                        type="button"
                        key={s}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedSymptoms(selectedSymptoms.filter(x => x !== s));
                          } else {
                            setSelectedSymptoms([...selectedSymptoms, s]);
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition cursor-pointer ${
                          isSelected
                            ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Personal Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Notes about sleep, exercise, medication or mood..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-emerald-600 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Save Cycle Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
