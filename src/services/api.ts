import {
  User,
  PatientProfile,
  Assessment,
  CycleEntry,
  ClinicalUpdate,
  Appointment,
  ReportRecord,
  ScreeningResult,
} from '../types';

export const api = {
  // Auth
  login: async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    }
    return res.json() as Promise<{ user: User; profile: PatientProfile | null; token: string }>;
  },

  signup: async (data: { name: string; email: string; password: string; confirmPassword: string }) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Signup failed');
    }
    return res.json() as Promise<{ user: User; profile: PatientProfile; token: string }>;
  },

  getMe: async (token?: string) => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch('/api/auth/me', { headers });
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json() as Promise<{ user: User; profile: PatientProfile | null }>;
  },

  // Patients (Doctor View)
  getPatients: async () => {
    const res = await fetch('/api/patients');
    if (!res.ok) throw new Error('Failed to fetch patients');
    return res.json() as Promise<{ patients: any[] }>;
  },

  getPatientDetail: async (id: string) => {
    const res = await fetch(`/api/patients/${id}`);
    if (!res.ok) throw new Error('Failed to fetch patient detail');
    return res.json() as Promise<{
      user: User;
      profile: PatientProfile | null;
      assessments: Assessment[];
      cycles: CycleEntry[];
      appointments: Appointment[];
      reports: ReportRecord[];
      latestAssessment: Assessment | null;
    }>;
  },

  // Assessments
  getAssessments: async (patientId?: string) => {
    const url = patientId ? `/api/assessments?patientId=${patientId}` : '/api/assessments';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch assessments');
    return res.json() as Promise<{ assessments: Assessment[] }>;
  },

  getAssessmentById: async (id: string) => {
    const res = await fetch(`/api/assessments/${id}`);
    if (!res.ok) throw new Error('Failed to fetch assessment');
    return res.json() as Promise<{ assessment: Assessment }>;
  },

  previewEvaluate: async (data: any) => {
    const res = await fetch('/api/assessments/evaluate-preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Preview evaluation failed');
    return res.json() as Promise<{ result: ScreeningResult }>;
  },

  submitAssessment: async (data: any) => {
    const res = await fetch('/api/assessments/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Submission failed');
    }
    return res.json() as Promise<{ assessment: Assessment; report: ReportRecord }>;
  },

  // Cycles
  getCycles: async (patientId?: string) => {
    const url = patientId ? `/api/cycles?patientId=${patientId}` : '/api/cycles';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch cycles');
    return res.json() as Promise<{ cycles: CycleEntry[] }>;
  },

  logCycle: async (data: Partial<CycleEntry> & { patientId: string }) => {
    const res = await fetch('/api/cycles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to log cycle');
    return res.json() as Promise<{ cycle: CycleEntry }>;
  },

  updateCycle: async (id: string, data: Partial<CycleEntry>) => {
    const res = await fetch(`/api/cycles/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update cycle');
    return res.json() as Promise<{ cycle: CycleEntry }>;
  },

  deleteCycle: async (id: string) => {
    const res = await fetch(`/api/cycles/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete cycle');
    return res.json() as Promise<{ message: string }>;
  },

  generateCycleInsights: async (patientId: string) => {
    const res = await fetch('/api/ai/cycle-insights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId }),
    });
    if (!res.ok) throw new Error('Failed to generate cycle insights');
    return res.json() as Promise<{
      insights: {
        title: string;
        content: string;
        observations: string[];
        recommendations: string[];
        disclaimer: string;
        generatedAt: string;
      };
    }>;
  },

  // AI Health Assistant
  chatWithAssistant: async (messages: { sender: 'user' | 'assistant'; text: string }[]) => {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });
    if (!res.ok) throw new Error('AI Assistant request failed');
    return res.json() as Promise<{ reply: string; disclaimer: string }>;
  },

  // Doctor AI Clinical Summary
  generateDoctorSummary: async (patientId: string) => {
    const res = await fetch('/api/ai/clinical-summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientId }),
    });
    if (!res.ok) throw new Error('Failed to generate clinical summary');
    return res.json() as Promise<{
      clinicalSummary: {
        summary: string;
        differentialConsiderations: string[];
        suggestedNextSteps: string[];
        safetyLabel: string;
        generatedAt: string;
      };
    }>;
  },

  // Clinical Updates
  getClinicalUpdates: async (topic?: string) => {
    const url = topic && topic !== 'All' ? `/api/clinical-updates?topic=${encodeURIComponent(topic)}` : '/api/clinical-updates';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch clinical updates');
    return res.json() as Promise<{ updates: ClinicalUpdate[] }>;
  },

  // Appointments
  getAppointments: async (params?: { patientId?: string; doctorId?: string }) => {
    const query = new URLSearchParams();
    if (params?.patientId) query.set('patientId', params.patientId);
    if (params?.doctorId) query.set('doctorId', params.doctorId);
    const res = await fetch(`/api/appointments?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch appointments');
    return res.json() as Promise<{ appointments: Appointment[] }>;
  },

  bookAppointment: async (data: Partial<Appointment>) => {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to book appointment');
    return res.json() as Promise<{ appointment: Appointment }>;
  },

  updateAppointmentStatus: async (id: string, status: string, clinicalNotes?: string) => {
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, clinicalNotes }),
    });
    if (!res.ok) throw new Error('Failed to update appointment');
    return res.json() as Promise<{ appointment: Appointment }>;
  },

  // Reports
  getReports: async (patientId?: string) => {
    const url = patientId ? `/api/reports?patientId=${patientId}` : '/api/reports';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json() as Promise<{ reports: ReportRecord[] }>;
  },

  getReportById: async (id: string) => {
    const res = await fetch(`/api/reports/${id}`);
    if (!res.ok) throw new Error('Failed to fetch report');
    return res.json() as Promise<{ report: ReportRecord; assessment: Assessment }>;
  },
};
