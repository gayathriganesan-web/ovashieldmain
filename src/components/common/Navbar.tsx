import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Sparkles, UserCheck, Stethoscope, ChevronDown, LogOut, PhoneCall, User as UserIcon } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenAuth?: () => void;
  onOpenAssistant?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenAuth,
  onOpenAssistant,
}) => {
  const { user, role, switchRole, switchPatientAccount, logout } = useAuth();
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              id="logo-brand-btn"
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-hidden"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <Shield size={22} className="stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xl font-bold font-display tracking-tight text-slate-900 flex items-center gap-1.5">
                  OvaShield
                  <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-sans">
                    PCOS Care
                  </span>
                </span>
                <p className="text-[11px] text-slate-500 -mt-0.5 hidden sm:block">Screening & Monitoring Platform</p>
              </div>
            </button>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Demo Switcher */}
            <div className="relative">
              <button
                id="demo-switcher-dropdown-btn"
                onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                {role === 'doctor' ? (
                  <Stethoscope size={14} className="text-emerald-600" />
                ) : (
                  <UserCheck size={14} className="text-purple-600" />
                )}
                <span className="capitalize">{role}: {user ? user.name.split(' ')[0] : 'Guest'}</span>
                <ChevronDown size={13} className="text-slate-400" />
              </button>

              {showRoleDropdown && (
                <div
                  id="role-switch-menu"
                  className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 text-xs"
                >
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Switch Test Account / Role
                  </div>
                  
                  <div className="py-1">
                    <button
                      id="switch-doctor-btn"
                      onClick={() => {
                        switchRole('doctor');
                        setShowRoleDropdown(false);
                        onSelectTab('dashboard');
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-emerald-50 cursor-pointer ${
                        role === 'doctor' ? 'bg-emerald-50/70 font-semibold text-emerald-900' : 'text-slate-700'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Stethoscope size={13} />
                      </div>
                      <div>
                        <div className="font-semibold">Dr. Elena Vance, MD</div>
                        <div className="text-[10px] text-slate-500">Reproductive Endocrinology</div>
                      </div>
                    </button>

                    <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase text-slate-400">Patient Profiles</div>
                    
                    <button
                      id="switch-pat-sophia-btn"
                      onClick={() => {
                        switchPatientAccount('sophia@example.com');
                        setShowRoleDropdown(false);
                        onSelectTab('dashboard');
                      }}
                      className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-purple-50 cursor-pointer text-slate-700"
                    >
                      <div>
                        <div className="font-medium">Sophia Miller (Age 26)</div>
                        <div className="text-[10px] text-slate-500">Irregular Cycles • Labs included</div>
                      </div>
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">High Risk</span>
                    </button>

                    <button
                      id="switch-pat-aria-btn"
                      onClick={() => {
                        switchPatientAccount('aria@example.com');
                        setShowRoleDropdown(false);
                        onSelectTab('dashboard');
                      }}
                      className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-purple-50 cursor-pointer text-slate-700"
                    >
                      <div>
                        <div className="font-medium">Aria Patel (Age 24)</div>
                        <div className="text-[10px] text-slate-500">Mild Irregularity • Acne</div>
                      </div>
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">Moderate</span>
                    </button>

                    <button
                      id="switch-pat-emma-btn"
                      onClick={() => {
                        switchPatientAccount('emma@example.com');
                        setShowRoleDropdown(false);
                        onSelectTab('dashboard');
                      }}
                      className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-purple-50 cursor-pointer text-slate-700"
                    >
                      <div>
                        <div className="font-medium">Emma Watson (Age 28)</div>
                        <div className="text-[10px] text-slate-500">Regular 28d Cycles</div>
                      </div>
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Low Risk</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* AI Assistant Quick Trigger */}
            {role === 'patient' && onOpenAssistant && (
              <button
                id="header-ai-assistant-btn"
                onClick={onOpenAssistant}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-800 hover:bg-purple-100 text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                <Sparkles size={14} className="text-purple-600" />
                <span>AI Health Assistant</span>
              </button>
            )}

            {/* User Profile / Menu */}
            {user ? (
              <div className="relative">
                <button
                  id="user-profile-menu-btn"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition cursor-pointer"
                >
                  <img
                    src={user.avatarUrl || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500/30"
                  />
                </button>

                {showProfileMenu && (
                  <div
                    id="profile-dropdown-menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-xs animate-in fade-in"
                  >
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="font-semibold text-slate-900">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>
                    <button
                      id="menu-profile-btn"
                      onClick={() => {
                        onSelectTab('profile');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-slate-50 text-slate-700 cursor-pointer"
                    >
                      <UserIcon size={14} />
                      <span>My Profile & Settings</span>
                    </button>
                    <button
                      id="menu-logout-btn"
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-rose-50 text-rose-600 cursor-pointer border-t border-slate-100"
                    >
                      <LogOut size={14} />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="header-login-btn"
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
