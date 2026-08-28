export type UserRole = 'patient' | 'doctor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
}

export interface PatientProfile {
  id: string;
  userId: string;
  dateOfBirth?: string;
  age: number;
  heightCm: number;
  weightKg: number;
  bmi: number;
  bmiCategory: string;
  phone?: string;
  emergencyContact?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MenstrualData {
  cycleLengthDays: number;
  periodDurationDays: number;
  regularity: 'regular' | 'somewhat_irregular' | 'very_irregular' | 'absent_amenorrhea';
  lastPeriodDate: string;
  missedPeriodsPastYear: number;
  flowIntensity: 'light' | 'moderate' | 'heavy' | 'very_heavy_clots';
  painLevel: 'none' | 'mild' | 'moderate' | 'severe';
}

export interface HormoneLabData {
  lh?: number; // mIU/mL
  fsh?: number; // mIU/mL
  lhFshRatio?: number;
  totalTestosterone?: number; // ng/dL
  freeTestosterone?: number; // pg/mL
  fastingInsulin?: number; // uIU/mL
  fastingGlucose?: number; // mg/dL
  dheaS?: number; // ug/dL
  amh?: number; // ng/mL
  prolactin?: number; // ng/mL
  tsh?: number; // uIU/mL
  hba1c?: number; // %
}

export interface SymptomsData {
  excessHairGrowthHirsutism: boolean; // facial, chest, abdomen
  acneCysticOrAdult: boolean;
  hairThinningScalp: boolean;
  skinDarkeningAcanthosis: boolean;
  skinTags: boolean;
  unexplainedWeightGain: boolean;
  difficultyLosingWeight: boolean;
  severeFatigue: boolean;
  moodSwingsAnxiety: boolean;
  pelvicPain: boolean;
  sleepApneaOrSnoring: boolean;
}

export interface LifestyleData {
  sleepHours: number;
  stressLevel: 'low' | 'moderate' | 'high' | 'severe';
  physicalActivityLevel: 'sedentary' | 'light' | 'moderate' | 'vigorous';
  dietPattern: 'balanced' | 'high_carb_sugar' | 'irregular_meals' | 'plant_based' | 'other';
  smokingOrAlcohol: boolean;
}

export type RiskCategory = 'Low' | 'Moderate' | 'High';

export interface ScreeningScoreBreakdown {
  baseScore: number;
  bmiScore: number;
  cycleScore: number;
  symptomScore: number;
  labScore: number;
  lifestyleScore: number;
  totalScore: number; // 0 to 100
}

export interface ScreeningResult {
  riskScore: number;
  riskCategory: RiskCategory;
  dominantPattern: string;
  patternDescription: string;
  breakdown: ScreeningScoreBreakdown;
  keyContributingFactors: string[];
  recommendations: string[];
  calculatedAt: string;
  disclaimer: string;
}

export interface Assessment {
  id: string;
  patientId: string;
  patientName: string;
  assessmentDate: string;
  age: number;
  heightCm: number;
  weightKg: number;
  bmi: number;
  cycleData: MenstrualData;
  hormoneData: HormoneLabData;
  symptoms: SymptomsData;
  lifestyleData: LifestyleData;
  screeningResult: ScreeningResult;
  aiExplanation?: AIExplanation;
  createdAt: string;
}

export interface AIExplanation {
  summary: string;
  contributingFactors: string[];
  educationalInsights: string[];
  questionsForDoctor: string[];
  disclaimer: string;
  generatedAt: string;
}

export interface CycleEntry {
  id: string;
  patientId: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  cycleLengthDays?: number;
  flow: 'spotting' | 'light' | 'medium' | 'heavy';
  symptomsNotes?: string[];
  painRating?: number;
  notes?: string;
  createdAt: string;
}

export interface AIInsight {
  id: string;
  patientId: string;
  assessmentId?: string;
  type: 'cycle' | 'screening' | 'lifestyle' | 'clinical_summary';
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface ClinicalUpdate {
  id: string;
  title: string;
  summary: string;
  content: string;
  topic: 'PCOS' | 'Hormones' | 'Menstrual Health' | 'Sleep & Stress' | 'Nutrition' | 'Exercise' | 'Research';
  keyTakeaway: string;
  evidenceSource: string;
  publishedAt: string;
  readTimeMinutes: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientAge?: number;
  patientRisk?: RiskCategory;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  timeSlot: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  type: 'Initial Consultation' | 'PCOS Screening Review' | 'Cycle Monitoring' | 'Follow-up';
  clinicalNotes?: string;
  patientNotes?: string;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  patientId: string;
  patientName: string;
  assessmentId: string;
  title: string;
  riskCategory: RiskCategory;
  assessmentDate: string;
  generatedAt: string;
  summary: string;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  disclaimer?: string;
}
