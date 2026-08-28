import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ClipboardCheck,
  CalendarDays,
  Sparkles,
  Newspaper,
  BotMessageSquare,
  FileText,
  User,
  Users,
  ShieldAlert,
  CalendarCheck,
  Stethoscope,
  HeartPulse,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isMobileOpen,
  onCloseMobile,
}) => {
  const { role, user } = useAuth();

  const patientNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'assessment', label: 'Health Assessment', icon: ClipboardCheck, highlight: true },
    { id: 'cycle', label: 'Cycle Tracker', icon: CalendarDays },
    { id: 'insights', label: 'Cycle Insights', icon: Sparkles },
    { id: 'updates', label: 'Clinical Updates', icon: Newspaper },
    { id: 'assistant', label: 'AI Health Assistant', icon: BotMessageSquare },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const doctorNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patients', icon: Users, highlight: true },
    { id: 'risk-monitoring', label: 'Risk Monitoring', icon: ShieldAlert },
    { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
    { id: 'reports', label: 'Clinical Reports', icon: FileText },
    { id: 'updates', label: 'Clinical Updates', icon: Newspaper },
    { id: 'profile', label: 'Doctor Profile', icon: Stethoscope },
  ];

  const navItems = role === 'doctor' ? doctorNavItems : patientNavItems;

  const handleItemClick = (id: string) => {
    onSelectTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside
      id="app-sidebar"
      className={`w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 transition-all duration-300 ${
        isMobileOpen ? 'fixed inset-y-0 left-0 z-50 shadow-2xl' : 'hidden md:flex'
      }`}
    >
      <div className="p-4 space-y-6">
        {/* User Role Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/80 via-slate-50 to-purple-50/50 border border-emerald-100/80">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120'}
                alt={user?.name || 'User'}
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/20 shadow-xs"
              />
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Guest User'}</h3>
              <p className="text-[11px] font-medium text-emerald-700 capitalize flex items-center gap-1">
                <HeartPulse size={11} />
                {role === 'doctor' ? 'Healthcare Provider' : 'Patient Account'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="space-y-1" aria-label="Sidebar Navigation">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {role === 'doctor' ? 'Clinical Navigation' : 'Health Portal'}
          </div>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
                  <span>{item.label}</span>
                </div>
                {item.highlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer Tip */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="p-3 rounded-xl bg-white border border-slate-200/70 text-[11px] space-y-1.5 shadow-2xs">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Clinical Rule Engine</span>
          </div>
          <p className="text-slate-500 leading-tight">
            Deterministic evaluation based on international Rotterdam PCOS consensus guidelines.
          </p>
        </div>
      </div>
    </aside>
  );
};
