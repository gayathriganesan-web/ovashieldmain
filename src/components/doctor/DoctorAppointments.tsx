import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Appointment } from '../../types';
import { LoadingState } from '../common/LoadingState';
import { CalendarCheck, Clock, User, Check, Edit2, MessageSquare, AlertCircle, Save } from 'lucide-react';

export const DoctorAppointments: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<string>('');

  const loadAppointments = async () => {
    try {
      setIsLoading(true);
      const res = await api.getAppointments({ doctorId: user?.id || 'usr_doc_1' });
      setAppointments(res.appointments);
    } catch (err) {
      console.error('Failed to load doctor appointments:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.updateAppointmentStatus(id, status);
      setAppointments(prev => prev.map(a => (a.id === id ? { ...a, status: status as any } : a)));
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const handleSaveNotes = async (id: string) => {
    try {
      await api.updateAppointmentStatus(id, undefined as any, notesDraft);
      setAppointments(prev => prev.map(a => (a.id === id ? { ...a, clinicalNotes: notesDraft } : a)));
      setEditingNotesId(null);
    } catch (err) {
      alert('Failed to save notes.');
    }
  };

  if (isLoading && appointments.length === 0) {
    return <LoadingState message="Loading consultation schedule..." />;
  }

  return (
    <div id="doctor-appointments-view" className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-800 text-xs font-bold">
          <CalendarCheck size={14} />
          <span>Consultation Schedule & Patient Follow-ups</span>
        </div>
        <h2 className="text-2xl font-bold font-display text-slate-900">Clinical Appointments</h2>
        <p className="text-xs text-slate-500">
          Manage upcoming patient reviews, update clinical consultation notes, and log follow-up actions.
        </p>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {appointments.map(apt => (
          <div
            key={apt.id}
            className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4 hover:border-slate-300 transition"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold font-display text-sm">
                  {apt.patientName[0]}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display">{apt.patientName}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>Age: {apt.patientAge} yrs</span>
                    <span>•</span>
                    <span className="font-semibold text-rose-700">{apt.patientRisk} Risk</span>
                    <span>•</span>
                    <span>Focus: {apt.type}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={apt.status}
                  onChange={e => handleUpdateStatus(apt.id, e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-emerald-600"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600 font-medium">
              <span className="flex items-center gap-1.5">
                <Clock size={14} className="text-slate-400" />
                {apt.appointmentDate} at {apt.timeSlot}
              </span>
            </div>

            {apt.patientNotes && (
              <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-700 space-y-0.5">
                <span className="font-bold text-slate-900 block">Patient Provided Reason / Questions:</span>
                <p>{apt.patientNotes}</p>
              </div>
            )}

            {/* Doctor Clinical Notes */}
            <div className="pt-2">
              {editingNotesId === apt.id ? (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">Add Clinical Note & Assessment:</label>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={e => setNotesDraft(e.target.value)}
                    placeholder="Enter diagnostic impressions, laboratory orders, or lifestyle recommendations..."
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-emerald-600 resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingNotesId(null)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSaveNotes(apt.id)}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer shadow-2xs"
                    >
                      <Save size={13} />
                      <span>Save Clinical Note</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100 text-xs">
                  <div className="space-y-1">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <MessageSquare size={13} className="text-emerald-700" />
                      Doctor Clinical Notes & Recommendations:
                    </span>
                    <p className="text-emerald-900 font-medium">
                      {apt.clinicalNotes || 'No notes added yet for this consultation.'}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setEditingNotesId(apt.id);
                      setNotesDraft(apt.clinicalNotes || '');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50 text-[11px] font-semibold cursor-pointer shadow-2xs shrink-0"
                  >
                    <Edit2 size={12} />
                    <span>{apt.clinicalNotes ? 'Edit' : 'Add Note'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
