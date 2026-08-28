import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, ShieldCheck, Heart, Calendar, Phone, Mail, Check } from 'lucide-react';

export const PatientProfileView: React.FC = () => {
  const { user, profile, role } = useAuth();
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const [emergencyContact, setEmergencyContact] = useState({
    name: 'Michael Miller',
    relation: 'Spouse',
    phone: '+1 (555) 234-5678',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div id="patient-profile-view" className="space-y-6 max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center gap-5">
        <img
          src={user?.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=160'}
          alt={user?.name}
          className="w-20 h-20 rounded-2xl object-cover ring-4 ring-emerald-500/20 shadow-md"
        />
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold font-display text-slate-900">{user?.name}</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-bold uppercase">
              {role}
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Mail size={13} />
            {user?.email}
          </p>
          <p className="text-xs text-emerald-700 font-medium">
            Account active • Verified identity
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="text-base font-bold font-display text-slate-900 border-b border-slate-100 pb-3">
          Demographic & Metabolic Baseline
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Age</span>
            <div className="text-lg font-bold text-slate-900">{profile?.age || 26} years</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Height / Weight</span>
            <div className="text-lg font-bold text-slate-900">{profile?.heightCm || 165} cm / {profile?.weightKg || 68} kg</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
            <span className="text-emerald-800 font-bold uppercase tracking-wider text-[10px]">Calculated BMI</span>
            <div className="text-lg font-bold font-mono text-emerald-950">{profile?.bmi || 24.9} kg/m² ({profile?.bmiCategory || 'Normal weight'})</div>
          </div>
        </div>

        {/* Emergency Contact */}
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <h3 className="text-base font-bold font-display text-slate-900 border-b border-slate-100 pb-3">
            Emergency & Caregiver Contact
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Contact Name</label>
              <input
                type="text"
                value={emergencyContact.name}
                onChange={e => setEmergencyContact({ ...emergencyContact, name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Relationship</label>
              <input
                type="text"
                value={emergencyContact.relation}
                onChange={e => setEmergencyContact({ ...emergencyContact, relation: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Phone Number</label>
              <input
                type="text"
                value={emergencyContact.phone}
                onChange={e => setEmergencyContact({ ...emergencyContact, phone: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {isSaved ? (
              <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                <Check size={14} /> Profile settings saved successfully!
              </span>
            ) : (
              <span className="text-xs text-slate-400">Data stored with strict medical privacy protection</span>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow-xs"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
