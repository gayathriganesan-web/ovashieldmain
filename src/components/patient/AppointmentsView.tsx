import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Appointment } from '../../types';
import { LoadingState } from '../common/LoadingState';
import { RiskBadge } from '../common/RiskBadge';
import { CalendarCheck, Plus, Clock, User, Stethoscope, CheckCircle2, AlertCircle, X } from 'lucide-react';

export const AppointmentsView: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showBookModal, setShowBookModal] = useState<boolean>(false);

  // Booking Form State
  const [appointmentDate, setAppointmentDate] = useState<string>(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [timeSlot, setTimeSlot] = useState<string>('10:00 AM');
  const [type, setType] = useState<string>('PCOS Screening & Hormone Review');
  const [patientNotes, setPatientNotes] = useState<string>('');

  const loadAppointments = async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const res = await api.getAppointments({ patientId: user.id });
      setAppointments(res.appointments);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.bookAppointment({
        patientId: user?.id || 'usr_pat_1',
        doctorId: 'usr_doc_1',
        appointmentDate,
        timeSlot,
        type,
        patientNotes,
      });
      setShowBookModal(false);
      await loadAppointments();
    } catch (err) {
      alert('Failed to book appointment.');
    }
  };

  if (isLoading && appointments.length === 0) {
    return <LoadingState message="Loading your appointments..." />;
  }

  return (
    <div id="patient-appointments-view" className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
            <CalendarCheck size={14} />
            <span>Specialist Consultations</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-slate-900">Clinical Appointments</h2>
          <p className="text-xs text-slate-500">
            Schedule and review consultation appointments with reproductive endocrinology specialists.
          </p>
        </div>

        <button
          id="btn-book-appointment-open"
          onClick={() => setShowBookModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition cursor-pointer"
        >
          <Plus size={16} />
          <span>Book Consultation</span>
        </button>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {appointments.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 text-xs">
            No consultations scheduled yet. Book your first appointment above.
          </div>
        ) : (
          appointments.map(apt => (
            <div
              key={apt.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span
                    className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                      apt.status === 'upcoming'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {apt.status}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{apt.type}</span>
                </div>

                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-display">
                  <Stethoscope size={16} className="text-emerald-600" />
                  {apt.doctorName}
                </h3>

                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock size={13} className="text-slate-400" />
                    {apt.appointmentDate} at {apt.timeSlot}
                  </span>
                </div>

                {apt.patientNotes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <strong className="text-slate-800">Your notes:</strong> {apt.patientNotes}
                  </p>
                )}

                {apt.clinicalNotes && (
                  <p className="text-xs text-emerald-950 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200">
                    <strong className="text-emerald-900">Doctor Clinical Notes:</strong> {apt.clinicalNotes}
                  </p>
                )}
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <span className="text-xs text-slate-400 font-mono">{apt.id}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Book Modal */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold font-display text-slate-900">Book Clinical Consultation</h3>
              <button onClick={() => setShowBookModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleBook} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Specialist</label>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Stethoscope size={14} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">Dr. Elena Vance, MD</div>
                    <div className="text-[10px] text-slate-500">Reproductive Endocrinology & Fertility</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Date</label>
                  <input
                    type="date"
                    required
                    value={appointmentDate}
                    onChange={e => setAppointmentDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Time Slot</label>
                  <select
                    value={timeSlot}
                    onChange={e => setTimeSlot(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:30 PM">03:30 PM</option>
                    <option value="04:30 PM">04:30 PM</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Consultation Focus</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900"
                >
                  <option value="PCOS Screening & Hormone Review">PCOS Screening & Hormone Review</option>
                  <option value="Menstrual Irregularity Diagnostic Follow-up">Menstrual Irregularity Diagnostic Follow-up</option>
                  <option value="Metabolic & Insulin Resistance Counseling">Metabolic & Insulin Resistance Counseling</option>
                  <option value="Preconception & Ovulation Assessment">Preconception & Ovulation Assessment</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Notes for Doctor (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Mention any symptoms, recent lab tests or specific questions..."
                  value={patientNotes}
                  onChange={e => setPatientNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
