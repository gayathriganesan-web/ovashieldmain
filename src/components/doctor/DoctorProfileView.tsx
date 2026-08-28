import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Stethoscope, Award, Mail, Phone, MapPin, ShieldCheck, Check } from 'lucide-react';

export const DoctorProfileView: React.FC = () => {
  const { user } = useAuth();

  return (
    <div id="doctor-profile-view" className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center gap-5">
        <img
          src={user?.avatarUrl || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=160'}
          alt={user?.name}
          className="w-20 h-20 rounded-2xl object-cover ring-4 ring-emerald-500/20 shadow-md"
        />
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold font-display text-slate-900">{user?.name || 'Dr. Elena Vance, MD'}</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
              Physician
            </span>
          </div>
          <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
            <Stethoscope size={13} />
            Reproductive Endocrinology & Fertility Specialist
          </p>
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Mail size={13} />
            {user?.email || 'doctor@ovashield.health'}
          </p>
        </div>
      </div>

      {/* Credentials & Clinic */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        <h3 className="text-base font-bold font-display text-slate-900 border-b border-slate-100 pb-3">
          Clinical Credentials & Licensing
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Medical License</span>
            <div className="text-base font-bold font-mono text-slate-900">CA-MED-994821</div>
            <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
              <ShieldCheck size={12} /> Active & Verified
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Board Certification</span>
            <div className="text-base font-bold text-slate-900">ABOG Subspecialty</div>
            <p className="text-[11px] text-slate-500">Reproductive Endocrinology</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Affiliated Clinic</span>
            <div className="text-base font-bold text-slate-900">OvaShield Clinical Center</div>
            <p className="text-[11px] text-slate-500">San Francisco, CA</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-950 space-y-1">
          <strong className="font-semibold block">Physician Decision Support Notice:</strong>
          <p className="leading-relaxed">
            All AI-assisted differential summaries and patient screening scores serve strictly as assistive screening metrics and clinical decision support. Final diagnostic determinations and prescription orders remain the exclusive clinical responsibility of the attending physician.
          </p>
        </div>
      </div>
    </div>
  );
};
