import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { db } from './server/db';
import { evaluatePCOSScreening, calculateBMI } from './src/services/screeningEngine';
import {
  generateAIExplanation,
  generateAICycleInsights,
  chatWithAIAssistant,
  generateDoctorClinicalSummary,
} from './server/aiService';
import { Assessment, CycleEntry, Appointment, ReportRecord, User } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// ==========================================
// 1. AUTHENTICATION & SESSION ROUTES
// ==========================================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const storedPassword = db.passwords[user.id];
  if (storedPassword && storedPassword !== password) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const profile = db.patientProfiles.find(p => p.userId === user.id);
  const token = `token_${user.id}_${Date.now()}`;

  res.json({
    user,
    profile: profile || null,
    token,
    message: 'Login successful',
  });
});

app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists.' });
  }

  const newUserId = `usr_pat_${Date.now()}`;
  const newUser: User = {
    id: newUserId,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    role: 'patient',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  db.passwords[newUserId] = password;

  const newProfile = {
    id: `prof_${Date.now()}`,
    userId: newUserId,
    age: 25,
    heightCm: 165,
    weightKg: 65,
    bmi: 23.9,
    bmiCategory: 'Normal weight',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.patientProfiles.push(newProfile);

  res.status(201).json({
    user: newUser,
    profile: newProfile,
    token: `token_${newUser.id}_${Date.now()}`,
    message: 'Account created successfully',
  });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  let userId = 'usr_pat_1'; // default demo patient

  if (authHeader && authHeader.startsWith('Bearer token_')) {
    const parts = authHeader.replace('Bearer token_', '').split('_');
    const matched = db.users.find(u => u.id === parts[0]);
    if (matched) userId = matched.id;
  }

  const user = db.users.find(u => u.id === userId) || db.users[1];
  const profile = db.patientProfiles.find(p => p.userId === user.id);

  res.json({ user, profile });
});

// ==========================================
// 2. PATIENT & DOCTOR DASHBOARD / PROFILES
// ==========================================

// Doctor view: List all patients with aggregated screening metrics
app.get('/api/patients', (req, res) => {
  const patientUsers = db.users.filter(u => u.role === 'patient');
  
  const patientCards = patientUsers.map(u => {
    const profile = db.patientProfiles.find(p => p.userId === u.id);
    const assessments = db.assessments.filter(a => a.patientId === u.id);
    const latestAssessment = assessments[assessments.length - 1];
    const cycles = db.cycleEntries.filter(c => c.patientId === u.id);
    const latestCycle = cycles[0];

    return {
      id: u.id,
      name: u.name,
      email: u.email,
      avatarUrl: u.avatarUrl,
      age: profile?.age || latestAssessment?.age || 26,
      bmi: profile?.bmi || latestAssessment?.bmi || 24.5,
      lastAssessmentDate: latestAssessment?.assessmentDate || 'No assessment yet',
      riskScore: latestAssessment?.screeningResult?.riskScore ?? null,
      riskCategory: latestAssessment?.screeningResult?.riskCategory || 'Pending',
      dominantPattern: latestAssessment?.screeningResult?.dominantPattern || 'Not screened',
      cyclePattern: latestAssessment?.cycleData?.regularity || 'Unknown',
      cycleCount: cycles.length,
      lastPeriodDate: latestCycle?.startDate || latestAssessment?.cycleData?.lastPeriodDate || 'N/A',
      status: latestAssessment?.screeningResult?.riskCategory === 'High' ? 'Requires Review' : 'Monitored',
    };
  });

  res.json({ patients: patientCards });
});

// Get individual patient detailed profile for Doctor or Patient
app.get('/api/patients/:id', (req, res) => {
  const { id } = req.params;
  const user = db.users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  const profile = db.patientProfiles.find(p => p.userId === id);
  const assessments = db.assessments.filter(a => a.patientId === id);
  const cycles = db.cycleEntries.filter(c => c.patientId === id);
  const appointments = db.appointments.filter(a => a.patientId === id);
  const reports = db.reports.filter(r => r.patientId === id);

  res.json({
    user,
    profile,
    assessments,
    cycles,
    appointments,
    reports,
    latestAssessment: assessments[assessments.length - 1] || null,
  });
});

// ==========================================
// 3. HEALTH ASSESSMENT & SCREENING ENGINE
// ==========================================

// Pre-evaluation calculation without saving (useful for interactive step-by-step preview)
app.post('/api/assessments/evaluate-preview', (req, res) => {
  try {
    const { age, heightCm, weightKg, cycleData, hormoneData, symptoms, lifestyleData } = req.body;
    const result = evaluatePCOSScreening({
      age: Number(age) || 25,
      heightCm: Number(heightCm) || 165,
      weightKg: Number(weightKg) || 60,
      cycleData: cycleData || {
        cycleLengthDays: 28,
        periodDurationDays: 5,
        regularity: 'regular',
        lastPeriodDate: new Date().toISOString().split('T')[0],
        missedPeriodsPastYear: 0,
        flowIntensity: 'moderate',
        painLevel: 'mild',
      },
      hormoneData: hormoneData || {},
      symptoms: symptoms || {
        excessHairGrowthHirsutism: false,
        acneCysticOrAdult: false,
        hairThinningScalp: false,
        skinDarkeningAcanthosis: false,
        skinTags: false,
        unexplainedWeightGain: false,
        difficultyLosingWeight: false,
        severeFatigue: false,
        moodSwingsAnxiety: false,
        pelvicPain: false,
        sleepApneaOrSnoring: false,
      },
      lifestyleData: lifestyleData || {
        sleepHours: 7,
        stressLevel: 'moderate',
        physicalActivityLevel: 'moderate',
        dietPattern: 'balanced',
        smokingOrAlcohol: false,
      },
    });

    res.json({ result });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Screening evaluation failed.' });
  }
});

// Submit completed assessment: deterministic scoring + server-side AI explanation + persistence
app.post('/api/assessments/submit', async (req, res) => {
  try {
    const {
      patientId = 'usr_pat_1',
      age,
      heightCm,
      weightKg,
      cycleData,
      hormoneData,
      symptoms,
      lifestyleData,
    } = req.body;

    const patient = db.users.find(u => u.id === patientId) || db.users[1];
    const { bmi, category: bmiCategory } = calculateBMI(Number(heightCm), Number(weightKg));

    // 1. Deterministic Rule-Based Screening
    const screeningResult = evaluatePCOSScreening({
      age: Number(age),
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      cycleData,
      hormoneData,
      symptoms,
      lifestyleData,
    });

    // 2. AI-Powered Educational Explanation via Gemini
    const aiExplanation = await generateAIExplanation({
      screeningResult,
      age: Number(age),
      bmi,
      cycleData,
      hormoneData,
      symptoms,
      lifestyleData,
    });

    // 3. Persist Assessment
    const assessmentId = `asm_${Date.now()}`;
    const assessmentDate = new Date().toISOString().split('T')[0];

    const newAssessment: Assessment = {
      id: assessmentId,
      patientId: patient.id,
      patientName: patient.name,
      assessmentDate,
      age: Number(age),
      heightCm: Number(heightCm),
      weightKg: Number(weightKg),
      bmi,
      cycleData,
      hormoneData: hormoneData || {},
      symptoms,
      lifestyleData,
      screeningResult,
      aiExplanation,
      createdAt: new Date().toISOString(),
    };

    db.assessments.push(newAssessment);

    // Update patient profile if exists
    const profile = db.patientProfiles.find(p => p.userId === patient.id);
    if (profile) {
      profile.age = Number(age);
      profile.heightCm = Number(heightCm);
      profile.weightKg = Number(weightKg);
      profile.bmi = bmi;
      profile.bmiCategory = bmiCategory;
      profile.updatedAt = new Date().toISOString();
    }

    // Auto-create report record
    const reportId = `rep_${Date.now()}`;
    const reportRecord: ReportRecord = {
      id: reportId,
      patientId: patient.id,
      patientName: patient.name,
      assessmentId,
      title: `PCOS Health Screening Dossier — ${screeningResult.riskCategory} Risk`,
      riskCategory: screeningResult.riskCategory,
      assessmentDate,
      generatedAt: new Date().toISOString(),
      summary: screeningResult.patternDescription,
    };
    db.reports.push(reportRecord);

    res.status(201).json({
      assessment: newAssessment,
      report: reportRecord,
      message: 'Assessment evaluated and persisted successfully',
    });
  } catch (err: any) {
    console.error('Error submitting assessment:', err);
    res.status(500).json({ error: err.message || 'Server error during assessment submission.' });
  }
});

app.get('/api/assessments', (req, res) => {
  const patientId = (req.query.patientId as string) || 'usr_pat_1';
  const assessments = db.assessments.filter(a => a.patientId === patientId);
  res.json({ assessments });
});

app.get('/api/assessments/:id', (req, res) => {
  const assessment = db.assessments.find(a => a.id === req.params.id);
  if (!assessment) {
    return res.status(404).json({ error: 'Assessment not found' });
  }
  res.json({ assessment });
});

// ==========================================
// 4. MENSTRUAL CYCLE TRACKER & AI INSIGHTS
// ==========================================

app.get('/api/cycles', (req, res) => {
  const patientId = (req.query.patientId as string) || 'usr_pat_1';
  const cycles = db.cycleEntries.filter(c => c.patientId === patientId);
  // Sort descending by startDate
  cycles.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  res.json({ cycles });
});

app.post('/api/cycles', (req, res) => {
  const {
    patientId = 'usr_pat_1',
    startDate,
    endDate,
    flow = 'medium',
    symptomsNotes = [],
    painRating = 1,
    notes = '',
  } = req.body;

  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'Start date and end date are required.' });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const durationDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

  // Calculate cycle length from previous cycle if exists
  const userCycles = db.cycleEntries
    .filter(c => c.patientId === patientId)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

  let cycleLengthDays = 28;
  if (userCycles.length > 0) {
    const lastStart = new Date(userCycles[0].startDate);
    const diff = Math.round(Math.abs(start.getTime() - lastStart.getTime()) / (1000 * 60 * 60 * 24));
    if (diff > 15 && diff < 120) {
      cycleLengthDays = diff;
    }
  }

  const newEntry: CycleEntry = {
    id: `cyc_${Date.now()}`,
    patientId,
    startDate,
    endDate,
    durationDays,
    cycleLengthDays,
    flow,
    symptomsNotes,
    painRating,
    notes,
    createdAt: new Date().toISOString(),
  };

  db.cycleEntries.unshift(newEntry);
  res.status(201).json({ cycle: newEntry, message: 'Cycle logged successfully' });
});

app.put('/api/cycles/:id', (req, res) => {
  const { id } = req.params;
  const index = db.cycleEntries.findIndex(c => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Cycle entry not found' });
  }

  const existing = db.cycleEntries[index];
  const { startDate, endDate, flow, symptomsNotes, painRating, notes } = req.body;

  const start = new Date(startDate || existing.startDate);
  const end = new Date(endDate || existing.endDate);
  const durationDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

  db.cycleEntries[index] = {
    ...existing,
    startDate: startDate || existing.startDate,
    endDate: endDate || existing.endDate,
    durationDays,
    flow: flow || existing.flow,
    symptomsNotes: symptomsNotes || existing.symptomsNotes,
    painRating: painRating !== undefined ? painRating : existing.painRating,
    notes: notes !== undefined ? notes : existing.notes,
  };

  res.json({ cycle: db.cycleEntries[index], message: 'Cycle updated successfully' });
});

app.delete('/api/cycles/:id', (req, res) => {
  const { id } = req.params;
  const index = db.cycleEntries.findIndex(c => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Cycle entry not found' });
  }
  db.cycleEntries.splice(index, 1);
  res.json({ message: 'Cycle entry deleted successfully' });
});

// Generate AI cycle insights on stored cycle records
app.post('/api/ai/cycle-insights', async (req, res) => {
  const patientId = req.body.patientId || 'usr_pat_1';
  const cycles = db.cycleEntries.filter(c => c.patientId === patientId);
  const insights = await generateAICycleInsights(cycles);
  res.json({ insights });
});

// ==========================================
// 5. AI HEALTH ASSISTANT (CHAT)
// ==========================================

app.post('/api/ai/chat', async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Messages array is required.' });
  }

  const response = await chatWithAIAssistant(messages);
  res.json(response);
});

// ==========================================
// 6. DOCTOR AI CLINICAL SUMMARY
// ==========================================

app.post('/api/ai/clinical-summary', async (req, res) => {
  const { patientId } = req.body;
  const patient = db.users.find(u => u.id === patientId);
  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  const profile = db.patientProfiles.find(p => p.userId === patientId);
  const assessments = db.assessments.filter(a => a.patientId === patientId);
  const latestAssessment = assessments[assessments.length - 1];

  const summary = await generateDoctorClinicalSummary({
    name: patient.name,
    age: profile?.age || latestAssessment?.age || 26,
    bmi: profile?.bmi || latestAssessment?.bmi || 24,
    screeningResult: latestAssessment?.screeningResult,
    cycleData: latestAssessment?.cycleData,
    symptoms: latestAssessment?.symptoms,
    hormoneData: latestAssessment?.hormoneData,
    lifestyleData: latestAssessment?.lifestyleData,
  });

  res.json({ clinicalSummary: summary });
});

// ==========================================
// 7. CLINICAL UPDATES
// ==========================================

app.get('/api/clinical-updates', (req, res) => {
  const { topic } = req.query;
  let updates = db.clinicalUpdates;
  if (topic && topic !== 'All') {
    const searchTopic = (topic as string).toLowerCase().trim();
    updates = updates.filter(u => {
      const uTopic = u.topic.toLowerCase();
      return uTopic === searchTopic || uTopic.includes(searchTopic) || searchTopic.includes(uTopic);
    });
  }
  res.json({ updates });
});

// ==========================================
// 8. APPOINTMENTS
// ==========================================

app.get('/api/appointments', (req, res) => {
  const { patientId, doctorId } = req.query;
  let appointments = db.appointments;
  if (patientId) {
    appointments = appointments.filter(a => a.patientId === patientId);
  }
  if (doctorId) {
    appointments = appointments.filter(a => a.doctorId === doctorId);
  }
  res.json({ appointments });
});

app.post('/api/appointments', (req, res) => {
  const {
    patientId = 'usr_pat_1',
    doctorId = 'usr_doc_1',
    appointmentDate,
    timeSlot,
    type = 'PCOS Screening Review',
    patientNotes = '',
  } = req.body;

  if (!appointmentDate || !timeSlot) {
    return res.status(400).json({ error: 'Date and time slot are required.' });
  }

  const patient = db.users.find(u => u.id === patientId) || db.users[1];
  const doctor = db.users.find(u => u.id === doctorId) || db.users[0];
  const assessments = db.assessments.filter(a => a.patientId === patientId);
  const latest = assessments[assessments.length - 1];

  const newAppointment: Appointment = {
    id: `apt_${Date.now()}`,
    patientId: patient.id,
    patientName: patient.name,
    patientAge: latest?.age || 26,
    patientRisk: latest?.screeningResult?.riskCategory || 'Moderate',
    doctorId: doctor.id,
    doctorName: doctor.name,
    appointmentDate,
    timeSlot,
    status: 'upcoming',
    type,
    patientNotes,
    createdAt: new Date().toISOString(),
  };

  db.appointments.push(newAppointment);
  res.status(201).json({ appointment: newAppointment, message: 'Appointment booked successfully' });
});

app.put('/api/appointments/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, clinicalNotes } = req.body;
  const apt = db.appointments.find(a => a.id === id);
  if (!apt) {
    return res.status(404).json({ error: 'Appointment not found' });
  }

  if (status) apt.status = status;
  if (clinicalNotes !== undefined) apt.clinicalNotes = clinicalNotes;

  res.json({ appointment: apt, message: 'Appointment updated' });
});

// ==========================================
// 9. REPORTS
// ==========================================

app.get('/api/reports', (req, res) => {
  const { patientId } = req.query;
  let reports = db.reports;
  if (patientId) {
    reports = reports.filter(r => r.patientId === patientId);
  }
  res.json({ reports });
});

app.get('/api/reports/:id', (req, res) => {
  const report = db.reports.find(r => r.id === req.params.id);
  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }
  const assessment = db.assessments.find(a => a.id === report.assessmentId);
  res.json({ report, assessment });
});

// Start Express server and attach Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OvaShield server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
