import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { LandingPage } from './components/landing/LandingPage';
import { AuthModal } from './components/auth/AuthModal';

// Patient Views
import { PatientDashboard } from './components/patient/PatientDashboard';
import { AssessmentForm } from './components/patient/AssessmentForm';
import { CycleTracker } from './components/patient/CycleTracker';
import { CycleInsightsView } from './components/patient/CycleInsightsView';
import { ClinicalUpdatesView } from './components/patient/ClinicalUpdatesView';
import { ReportsView } from './components/patient/ReportsView';
import { AppointmentsView } from './components/patient/AppointmentsView';
import { PatientProfileView } from './components/patient/PatientProfileView';

// Doctor Views
import { DoctorDashboard } from './components/doctor/DoctorDashboard';
import { PatientList } from './components/doctor/PatientList';
import { PatientDetailProfile } from './components/doctor/PatientDetailProfile';
import { DoctorAppointments } from './components/doctor/DoctorAppointments';
import { DoctorReports } from './components/doctor/DoctorReports';
import { DoctorProfileView } from './components/doctor/DoctorProfileView';

// AI Assistant
import { AIHealthAssistant } from './components/ai/AIHealthAssistant';

import { Sparkles, MessageCircle, X } from 'lucide-react';

function AppContent() {
  const { user, role, isLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showLanding, setShowLanding] = useState<boolean>(false);
  const [showAssistantModal, setShowAssistantModal] = useState<boolean>(false);

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setCurrentTab('patients');
  };

  const handleTabChange = (tab: string) => {
    if (tab !== 'patients') {
      setSelectedPatientId(null);
    }
    setCurrentTab(tab);
  };

  if (showLanding) {
    return (
      <>
        <LandingPage
          onGetStarted={() => {
            setShowLanding(false);
            setCurrentTab('dashboard');
          }}
          onSelectDoctor={() => {
            setShowLanding(false);
            setCurrentTab('dashboard');
          }}
        />
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      </>
    );
  }

  return (
    <div id="ovashield-application-root" className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans antialiased">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={handleTabChange}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenAssistant={() => setShowAssistantModal(true)}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Navigation Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={handleTabChange}
        />

        {/* Dynamic Canvas / Main View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          {role === 'doctor' ? (
            /* ================= DOCTOR VIEWS ================= */
            <>
              {currentTab === 'dashboard' && (
                <DoctorDashboard
                  onSelectPatient={handleSelectPatient}
                  onNavigate={handleTabChange}
                />
              )}
              {currentTab === 'patients' && (
                selectedPatientId ? (
                  <PatientDetailProfile
                    patientId={selectedPatientId}
                    onBack={() => setSelectedPatientId(null)}
                  />
                ) : (
                  <PatientList
                    onSelectPatient={handleSelectPatient}
                  />
                )
              )}
              {currentTab === 'risk-monitoring' && (
                <DoctorDashboard
                  onSelectPatient={handleSelectPatient}
                  onNavigate={handleTabChange}
                />
              )}
              {currentTab === 'appointments' && <DoctorAppointments />}
              {currentTab === 'reports' && <DoctorReports />}
              {currentTab === 'updates' && <ClinicalUpdatesView />}
              {currentTab === 'profile' && <DoctorProfileView />}
            </>
          ) : (
            /* ================= PATIENT VIEWS ================= */
            <>
              {currentTab === 'dashboard' && (
                <PatientDashboard onNavigate={handleTabChange} />
              )}
              {currentTab === 'assessment' && (
                <AssessmentForm
                  onComplete={() => setCurrentTab('reports')}
                  onNavigateToReports={() => setCurrentTab('reports')}
                />
              )}
              {currentTab === 'cycle' && (
                <CycleTracker onNavigateToInsights={() => setCurrentTab('insights')} />
              )}
              {currentTab === 'insights' && <CycleInsightsView />}
              {currentTab === 'updates' && <ClinicalUpdatesView />}
              {currentTab === 'assistant' && <AIHealthAssistant />}
              {currentTab === 'reports' && <ReportsView />}
              {currentTab === 'profile' && <PatientProfileView />}
            </>
          )}
        </main>
      </div>

      {/* Floating AI Assistant Trigger Bubble for Patient Mode */}
      {role === 'patient' && currentTab !== 'assistant' && (
        <button
          id="floating-ai-assistant-btn"
          onClick={() => setShowAssistantModal(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-purple-700 to-indigo-800 text-white font-bold text-xs shadow-xl shadow-purple-900/25 hover:scale-105 transition-transform cursor-pointer border border-purple-400/30"
          title="Open AI Health Assistant"
        >
          <Sparkles size={16} className="text-purple-200 animate-pulse" />
          <span>Ask AI Assistant</span>
        </button>
      )}

      {/* Floating AI Assistant Modal */}
      {showAssistantModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <AIHealthAssistant isModal={true} onClose={() => setShowAssistantModal(false)} />
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
