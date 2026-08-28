import { GoogleGenAI } from '@google/genai';
import { ScreeningResult, MenstrualData, HormoneLabData, SymptomsData, LifestyleData, CycleEntry } from '../src/types';

let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI | null {
  if (process.env.GEMINI_API_KEY) {
    if (!aiClient) {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return aiClient;
  }
  return null;
}

const MEDICAL_SAFETY_SYSTEM_INSTRUCTION = `
You are the OvaShield AI Health Education Assistant, a specialized women's health educational companion for PCOS and menstrual wellness.

CRITICAL SAFETY & CLINICAL GUARDRAILS:
1. NEVER provide a medical diagnosis (e.g. NEVER state "You have PCOS"). Always refer to findings as "PCOS-related risk markers", "screening patterns", or "educational screening estimates".
2. NEVER prescribe medications, calculate or recommend pharmaceutical dosages (e.g. Spironolactone, Metformin, Birth Control Pills, Clomid, Inositol dosages as prescriptions).
3. NEVER claim certainty or replace clinical judgment.
4. Always urge users to consult a licensed healthcare professional, OB/GYN, or reproductive endocrinologist for clinical diagnosis and individualized care.
5. If the user mentions emergency signs (e.g. sudden severe acute pelvic pain, heavy hemorrhaging soaking a pad per hour, fainting, severe depression), immediately advise them to seek emergency medical attention or contact urgent care.
6. Tone: Empathetic, scientifically grounded, respectful, clear, and educational.
`;

/**
 * 1. AI Health Explanation for Screening Assessment
 */
export async function generateAIExplanation(data: {
  screeningResult: ScreeningResult;
  age: number;
  bmi: number;
  cycleData: MenstrualData;
  hormoneData?: HormoneLabData;
  symptoms: SymptomsData;
  lifestyleData: LifestyleData;
}) {
  const disclaimer =
    'This AI-powered explanation is provided strictly for educational and screening context. It is not a medical diagnosis and does not replace the evaluation of a qualified healthcare provider.';

  const ai = getAI();
  if (!ai) {
    // Return structured safe evidence-based fallback
    return {
      summary: `Your screening assessment indicates a ${data.screeningResult.riskCategory.toLowerCase()} risk profile (${data.screeningResult.riskScore}/100) aligned with the pattern: ${data.screeningResult.dominantPattern}.`,
      contributingFactors: data.screeningResult.keyContributingFactors.length > 0 
        ? data.screeningResult.keyContributingFactors 
        : ['Menstrual rhythm characteristics', 'Reported physical indicators', 'General metabolic and lifestyle balance'],
      educationalInsights: [
        'Polycystic Ovary Syndrome (PCOS) is a common endocrine condition characterized by hormonal fluctuations, ovulatory variation, and metabolic factors.',
        'Tracking cycle length and symptom patterns over multiple months provides vital data when consulting with a gynecologist or endocrinologist.',
        'Lifestyle factors such as balanced low-glycemic nutrition, consistent sleep, and regular resistance exercise can support hormonal equilibrium.'
      ],
      questionsForDoctor: [
        'Based on my cycle variation and symptom pattern, would you recommend evaluating my fasting insulin and hormone levels (LH, FSH, Testosterone)?',
        'Would a pelvic ultrasound be beneficial to assess my ovarian morphology?',
        'What lifestyle or dietary strategies would best support my specific metabolic and cycle goals?'
      ],
      disclaimer,
      generatedAt: new Date().toISOString(),
    };
  }

  try {
    const prompt = `
Generate a structured educational explanation for a patient's PCOS screening result.

Patient Profile:
- Age: ${data.age}
- Calculated BMI: ${data.bmi}
- Deterministic Screening Score: ${data.screeningResult.riskScore}/100
- Risk Category: ${data.screeningResult.riskCategory}
- Identified Pattern: ${data.screeningResult.dominantPattern}
- Menstrual Regularity: ${data.cycleData.regularity}, Typical Cycle Length: ${data.cycleData.cycleLengthDays} days, Missed Periods: ${data.cycleData.missedPeriodsPastYear}
- Key Symptoms: ${Object.entries(data.symptoms).filter(([_, v]) => v).map(([k]) => k).join(', ') || 'None reported'}
- Lab Values Provided: ${JSON.stringify(data.hormoneData || {})}
- Lifestyle: Sleep ${data.lifestyleData.sleepHours}h, Stress: ${data.lifestyleData.stressLevel}, Activity: ${data.lifestyleData.physicalActivityLevel}

Respond with a JSON object with this exact structure:
{
  "summary": "A 2-3 sentence empathetic, objective summary of what this screening result means without diagnosing.",
  "contributingFactors": ["3-5 clear bullet points explaining why these specific factors contributed to the score"],
  "educationalInsights": ["2-3 evidence-based educational facts about PCOS biology and hormones"],
  "questionsForDoctor": ["3-4 clear, actionable questions the patient can ask their doctor during their next visit"]
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: MEDICAL_SAFETY_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      summary: parsed.summary || `Your assessment indicates a ${data.screeningResult.riskCategory.toLowerCase()} risk pattern (${data.screeningResult.riskScore}/100).`,
      contributingFactors: parsed.contributingFactors || data.screeningResult.keyContributingFactors,
      educationalInsights: parsed.educationalInsights || [
        'PCOS involves complex interactions between ovarian hormone synthesis, insulin signaling, and lifestyle factors.',
        'Regular menstrual tracking helps identify follicular phase duration and ovulation regularity.'
      ],
      questionsForDoctor: parsed.questionsForDoctor || [
        'Would hormone blood panels (free/total testosterone, LH/FSH, DHEA-S) be appropriate for me?',
        'Do my symptoms warrant an ultrasound scan or fasting glucose tolerance check?'
      ],
      disclaimer,
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('Error generating AI explanation:', err);
    return {
      summary: `Your screening assessment reflects a ${data.screeningResult.riskCategory.toLowerCase()} risk category (${data.screeningResult.riskScore}/100).`,
      contributingFactors: data.screeningResult.keyContributingFactors,
      educationalInsights: [
        'PCOS affects approximately 8-13% of reproductive-aged women globally.',
        'Comprehensive clinical diagnosis requires meeting standard medical consensus criteria (such as Rotterdam criteria).'
      ],
      questionsForDoctor: [
        'How do my tracked symptoms align with clinical diagnostic criteria?',
        'What diagnostic lab tests or imaging would you recommend?'
      ],
      disclaimer,
      generatedAt: new Date().toISOString(),
    };
  }
}

/**
 * 2. AI Cycle Insights
 */
export async function generateAICycleInsights(cycleEntries: CycleEntry[]) {
  const disclaimer = 'AI-generated cycle insights are estimates based on logged dates and do not guarantee ovulation or fertility timing.';
  
  if (!cycleEntries || cycleEntries.length === 0) {
    return {
      title: 'Initial Cycle Baseline',
      content: 'Log at least 2 to 3 consecutive menstrual cycles to enable intelligent trend detection and regularity analysis.',
      observations: ['No previous cycle records found.'],
      recommendations: ['Log your next period start date as soon as bleeding begins.'],
      disclaimer,
      generatedAt: new Date().toISOString(),
    };
  }

  const ai = getAI();
  const cycleSummary = cycleEntries.map((c, i) => ({
    cycleNumber: i + 1,
    startDate: c.startDate,
    endDate: c.endDate,
    durationDays: c.durationDays,
    cycleLengthDays: c.cycleLengthDays || 'Pending',
    flow: c.flow,
  }));

  if (!ai) {
    const lengths = cycleEntries.filter(c => c.cycleLengthDays).map(c => c.cycleLengthDays as number);
    const avg = lengths.length > 0 ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 28;
    const variance = lengths.length > 1 ? Math.max(...lengths) - Math.min(...lengths) : 0;
    
    return {
      title: variance > 7 ? 'Noted Cycle Length Variation' : 'Consistent Cycle Baseline',
      content: `Your logged history shows an average cycle length of approximately ${avg} days with a variance of ${variance} days across recorded cycles. Consistent tracking helps evaluate follicular predictability.`,
      observations: [
        `Average cycle length: ${avg} days`,
        variance > 7 ? `Detected variation of ${variance} days between cycles.` : 'Cycles show relatively consistent intervals.'
      ],
      recommendations: [
        'Continue logging both start and end dates to refine personal follicular phase tracking.',
        'Note any associated symptoms (cramping, mood changes, acne flare-ups) around cycle onset.'
      ],
      disclaimer,
      generatedAt: new Date().toISOString(),
    };
  }

  try {
    const prompt = `
Analyze this user's logged menstrual cycle history and provide educational observations.

Cycle Data:
${JSON.stringify(cycleSummary, null, 2)}

Provide a JSON object with:
{
  "title": "Short descriptive insight title (e.g. 'Moderate Cycle Length Variation Detected')",
  "content": "A 2-3 sentence clear, encouraging educational insight summarizing the pattern and what it suggests for discussion with a doctor.",
  "observations": ["2-3 bullet point observations on cycle length, regularity, or trend"],
  "recommendations": ["2-3 practical tracking recommendations"]
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: MEDICAL_SAFETY_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      title: parsed.title || 'Cycle Pattern Analysis',
      content: parsed.content || 'Your logged cycles provide valuable baseline trends for your upcoming healthcare consultations.',
      observations: parsed.observations || ['Logged cycles show observable timing patterns.'],
      recommendations: parsed.recommendations || ['Keep recording cycle start and end dates consistently.'],
      disclaimer,
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('Error generating cycle insights:', err);
    return {
      title: 'Cycle Pattern Overview',
      content: 'Your tracked cycles reflect your personal hormonal rhythm. Continue tracking consistently.',
      observations: ['Historical entries recorded successfully.'],
      recommendations: ['Maintain regular logs each month.'],
      disclaimer,
      generatedAt: new Date().toISOString(),
    };
  }
}

/**
 * 3. AI Health Assistant Chat
 */
export async function chatWithAIAssistant(messages: { sender: 'user' | 'assistant'; text: string }[]) {
  const disclaimer = 'Educational Assistant — Not a Diagnostic Tool. Does not provide prescriptions or replace a doctor.';
  const lastUserMessage = messages[messages.length - 1]?.text || '';

  const ai = getAI();
  if (!ai) {
    // Safe offline intelligent responder
    let responseText = `Thank you for asking about "${lastUserMessage}". In PCOS and women's health, hormonal harmony is influenced by insulin sensitivity, ovarian follicle development, sleep quality, and stress levels.`;
    if (lastUserMessage.toLowerCase().includes('diet') || lastUserMessage.toLowerCase().includes('food') || lastUserMessage.toLowerCase().includes('nutrition')) {
      responseText = `Nutrition plays a major role in PCOS wellness! Clinical research highlights focusing on low-glycemic complex carbohydrates (e.g., quinoa, oats, leafy greens), adequate protein with every meal to stabilize blood glucose, and healthy anti-inflammatory fats (omega-3s from chia seeds, walnuts, fatty fish). Always consult a clinical dietitian for individualized guidance.`;
    } else if (lastUserMessage.toLowerCase().includes('pregnant') || lastUserMessage.toLowerCase().includes('fertility')) {
      responseText = `While PCOS can cause irregular ovulation, many women with PCOS conceive naturally or with guided medical support. Tracking ovulation markers (such as basal body temperature, cervical mucus, and LH test strips) alongside reproductive endocrinologist consultations is key.`;
    } else if (lastUserMessage.toLowerCase().includes('medicine') || lastUserMessage.toLowerCase().includes('dose') || lastUserMessage.toLowerCase().includes('pill')) {
      responseText = `As an educational assistant, I cannot prescribe medications, recommend pharmaceutical dosages, or modify treatment plans. Please consult your prescribing physician or gynecologist for all medication inquiries.`;
    }

    return {
      reply: responseText,
      disclaimer,
    };
  }

  try {
    const formattedHistory = messages.slice(0, -1).map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }));

    const chat = ai.chats.create({
      model: 'gemini-3.7-flash',
      history: formattedHistory,
      config: {
        systemInstruction: `${MEDICAL_SAFETY_SYSTEM_INSTRUCTION}
Keep answers concise, empowering, structured with clear paragraphs or bullet points where helpful.
Always remind the user that this assistant is strictly educational and not a substitute for clinical care.`,
      },
    });

    const result = await chat.sendMessage({
      message: lastUserMessage,
    });

    return {
      reply: result.text || 'I am here to provide educational information on PCOS, cycles, and lifestyle balance.',
      disclaimer,
    };
  } catch (err) {
    console.error('Error in chat assistant:', err);
    return {
      reply: 'I am here to assist with educational questions regarding PCOS biology, menstrual cycle tracking, and evidence-based lifestyle habits. Please consult your physician for personalized medical advice.',
      disclaimer,
    };
  }
}

/**
 * 4. AI Clinical Summary for Doctors
 */
export async function generateDoctorClinicalSummary(patientData: any) {
  const ai = getAI();
  const safetyLabel = 'AI-Assisted Summary — Requires Professional Review. AI does not replace clinical judgment.';

  if (!ai) {
    return {
      summary: `Patient ${patientData.name || 'Record'} presents with a ${patientData.screeningResult?.riskCategory || 'Moderate'} risk screening estimate (Score: ${patientData.screeningResult?.riskScore || 'N/A'}/100). Key markers include ${patientData.screeningResult?.dominantPattern || 'menstrual irregularity with associated clinical features'}.`,
      differentialConsiderations: [
        'Evaluate Rotterdam criteria: Oligo/anovulation, clinical/biochemical hyperandrogenism, polycystic ovarian morphology on ultrasound.',
        'Rule out non-classic congenital adrenal hyperplasia (17-OHP), hyperprolactinemia, and thyroid dysfunction (TSH).',
        'Assess metabolic parameters: Fasting lipid panel, 2-hour OGTT / HbA1c, fasting insulin for HOMA-IR.'
      ],
      suggestedNextSteps: [
        'Schedule transvaginal / pelvic ultrasound examination.',
        'Review comprehensive endocrine and metabolic blood panels.',
        'Discuss targeted nutritional strategies and cycle regulation options.'
      ],
      safetyLabel,
      generatedAt: new Date().toISOString(),
    };
  }

  try {
    const prompt = `
Generate a concise, professional clinical briefing for a reviewing physician based on this patient's PCOS screening data.

Patient Dossier:
- Name: ${patientData.name}
- Age: ${patientData.age}
- BMI: ${patientData.bmi}
- Risk Category: ${patientData.screeningResult?.riskCategory} (Score: ${patientData.screeningResult?.riskScore}/100)
- Phenotype / Pattern: ${patientData.screeningResult?.dominantPattern}
- Menstrual Profile: Regularity: ${patientData.cycleData?.regularity}, Cycle length: ${patientData.cycleData?.cycleLengthDays}d, Missed: ${patientData.cycleData?.missedPeriodsPastYear}
- Reported Symptoms: ${JSON.stringify(patientData.symptoms || {})}
- Available Lab Values: ${JSON.stringify(patientData.hormoneData || {})}
- Lifestyle Factors: ${JSON.stringify(patientData.lifestyleData || {})}

Provide a JSON response:
{
  "summary": "2-3 sentence concise clinical synthesis highlighting the salient risk drivers.",
  "differentialConsiderations": ["3-4 clinical differentials or diagnostic exclusion steps (e.g. 17-OHP, TSH, Prolactin, Ultrasound)"],
  "suggestedNextSteps": ["3-4 targeted clinical management next steps for physician consideration"]
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a clinical decision support assistant for licensed physicians. Summarize data objectively. Do not claim diagnostic certainty.",
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      summary: parsed.summary || `Patient demonstrates markers compatible with ${patientData.screeningResult?.dominantPattern || 'PCOS risk pattern'}.`,
      differentialConsiderations: parsed.differentialConsiderations || [
        'Rotterdam Criteria alignment',
        'Metabolic profile evaluation (HbA1c / Lipid / Fasting Insulin)',
        'Thyroid & Prolactin exclusion'
      ],
      suggestedNextSteps: parsed.suggestedNextSteps || [
        'Transvaginal pelvic ultrasound',
        'Fasting metabolic panel',
        'Personalized treatment consultation'
      ],
      safetyLabel,
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.error('Error generating doctor summary:', err);
    return {
      summary: `Patient demonstrates ${patientData.screeningResult?.riskCategory || 'elevated'} risk indicators requiring clinical correlation.`,
      differentialConsiderations: ['Endocrine panel confirmation', 'Exclusion of secondary causes'],
      suggestedNextSteps: ['Comprehensive pelvic ultrasound', 'Physician follow-up'],
      safetyLabel,
      generatedAt: new Date().toISOString(),
    };
  }
}
