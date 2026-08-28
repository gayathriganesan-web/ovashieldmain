import {
  MenstrualData,
  HormoneLabData,
  SymptomsData,
  LifestyleData,
  ScreeningResult,
  ScreeningScoreBreakdown,
  RiskCategory,
} from '../types';

/**
 * Medically Reviewed Screening Threshold Configuration Layer
 * 
 * Based on international evidence-based guidelines for PCOS assessment
 * (Rotterdam consensus criteria markers: Ovulatory dysfunction, Hyperandrogenism, 
 * Metabolic & endocrine features).
 */
export interface ScreeningRuleConfig {
  weights: {
    bmi: number;
    menstrual: number;
    symptoms: number;
    hormones: number;
    lifestyle: number;
  };
  thresholds: {
    lowRiskMax: number;
    moderateRiskMax: number;
    bmiOverweight: number;
    bmiObese: number;
    normalCycleMinDays: number;
    normalCycleMaxDays: number;
    lhFshRatioThreshold: number;
    testosteroneHighNgDl: number;
    fastingInsulinHigh: number;
  };
}

export const DEFAULT_SCREENING_CONFIG: ScreeningRuleConfig = {
  weights: {
    bmi: 10,
    menstrual: 30,
    symptoms: 30,
    hormones: 20,
    lifestyle: 10,
  },
  thresholds: {
    lowRiskMax: 29,
    moderateRiskMax: 64,
    bmiOverweight: 25.0,
    bmiObese: 30.0,
    normalCycleMinDays: 24,
    normalCycleMaxDays: 35,
    lhFshRatioThreshold: 2.0,
    testosteroneHighNgDl: 45.0, // Typical reference cutoff for elevated total testosterone
    fastingInsulinHigh: 12.0,
  },
};

export function calculateBMI(heightCm: number, weightKg: number): { bmi: number; category: string } {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return { bmi: 0, category: 'Unknown' };
  }
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  
  let category = 'Normal weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi >= 18.5 && bmi < 25) category = 'Normal weight';
  else if (bmi >= 25 && bmi < 30) category = 'Overweight';
  else if (bmi >= 30 && bmi < 35) category = 'Obesity Class I';
  else category = 'Obesity Class II+';

  return { bmi, category };
}

/**
 * Deterministic Rule-Based PCOS Screening Calculator
 */
export function evaluatePCOSScreening(params: {
  age: number;
  heightCm: number;
  weightKg: number;
  cycleData: MenstrualData;
  hormoneData?: HormoneLabData;
  symptoms: SymptomsData;
  lifestyleData: LifestyleData;
  config?: ScreeningRuleConfig;
}): ScreeningResult {
  const config = params.config || DEFAULT_SCREENING_CONFIG;
  const { heightCm, weightKg, cycleData, hormoneData = {}, symptoms, lifestyleData } = params;

  const keyContributingFactors: string[] = [];
  const recommendations: string[] = [];

  // 1. BMI Score (0 to 10)
  const { bmi } = calculateBMI(heightCm, weightKg);
  let bmiScore = 0;
  if (bmi >= config.thresholds.bmiObese) {
    bmiScore = 10;
    keyContributingFactors.push(`Elevated BMI (${bmi} kg/m²), indicating metabolic correlation risk`);
  } else if (bmi >= config.thresholds.bmiOverweight) {
    bmiScore = 5;
    keyContributingFactors.push(`Overweight BMI tier (${bmi} kg/m²)`);
  }

  // 2. Menstrual Dysfunction Score (0 to 30)
  let cycleScore = 0;
  if (cycleData.regularity === 'absent_amenorrhea') {
    cycleScore += 26;
    keyContributingFactors.push('Secondary amenorrhea (absent periods), a major marker of ovulatory dysfunction');
  } else if (cycleData.regularity === 'very_irregular') {
    cycleScore += 22;
    keyContributingFactors.push('Marked menstrual cycle irregularity (>35 days or highly variable)');
  } else if (cycleData.regularity === 'somewhat_irregular') {
    cycleScore += 12;
    keyContributingFactors.push('Mild to moderate menstrual cycle irregularity');
  }

  if (cycleData.cycleLengthDays > config.thresholds.normalCycleMaxDays) {
    cycleScore += 4;
  } else if (cycleData.cycleLengthDays < config.thresholds.normalCycleMinDays && cycleData.cycleLengthDays > 0) {
    cycleScore += 3;
  }

  if (cycleData.missedPeriodsPastYear >= 4) {
    cycleScore += 5;
    keyContributingFactors.push(`Reported ${cycleData.missedPeriodsPastYear} missed cycles in the past 12 months (oligomenorrhea)`);
  }

  cycleScore = Math.min(30, cycleScore);

  // 3. Clinical Symptoms / Hyperandrogenism Score (0 to 30)
  let symptomScore = 0;
  let androgenCount = 0;

  if (symptoms.excessHairGrowthHirsutism) {
    symptomScore += 9;
    androgenCount++;
    keyContributingFactors.push('Excess facial or body hair growth (clinical hirsutism)');
  }
  if (symptoms.acneCysticOrAdult) {
    symptomScore += 6;
    androgenCount++;
    keyContributingFactors.push('Persistent cystic or adult-onset acne');
  }
  if (symptoms.hairThinningScalp) {
    symptomScore += 6;
    androgenCount++;
    keyContributingFactors.push('Scalp hair thinning / androgenetic alopecia pattern');
  }
  if (symptoms.skinDarkeningAcanthosis) {
    symptomScore += 5;
    keyContributingFactors.push('Acanthosis nigricans (velvety skin darkening on neck/creases), suggestive of insulin resistance');
  }
  if (symptoms.skinTags) {
    symptomScore += 2;
  }
  if (symptoms.unexplainedWeightGain || symptoms.difficultyLosingWeight) {
    symptomScore += 4;
    keyContributingFactors.push('Difficulty managing weight despite routine habits');
  }
  if (symptoms.severeFatigue || symptoms.sleepApneaOrSnoring) {
    symptomScore += 3;
  }
  if (symptoms.moodSwingsAnxiety) {
    symptomScore += 2;
  }

  symptomScore = Math.min(30, symptomScore);

  // 4. Lab / Hormone Marker Score (0 to 20)
  let labScore = 0;
  let hasLabData = false;

  // LH/FSH ratio
  let ratio = hormoneData.lhFshRatio;
  if (!ratio && hormoneData.lh && hormoneData.fsh && hormoneData.fsh > 0) {
    ratio = Number((hormoneData.lh / hormoneData.fsh).toFixed(2));
  }

  if (ratio && ratio >= config.thresholds.lhFshRatioThreshold) {
    labScore += 8;
    hasLabData = true;
    keyContributingFactors.push(`Elevated LH/FSH ratio (${ratio}:1), characteristic of altered gonadotropin pulsatility`);
  }

  if (hormoneData.totalTestosterone && hormoneData.totalTestosterone >= config.thresholds.testosteroneHighNgDl) {
    labScore += 8;
    hasLabData = true;
    keyContributingFactors.push(`Biochemical hyperandrogenism (Total Testosterone: ${hormoneData.totalTestosterone} ng/dL)`);
  }

  if (hormoneData.fastingInsulin && hormoneData.fastingInsulin >= config.thresholds.fastingInsulinHigh) {
    labScore += 4;
    hasLabData = true;
    keyContributingFactors.push(`Elevated fasting insulin (${hormoneData.fastingInsulin} uIU/mL), suggestive of hyperinsulinemia`);
  }

  if (hormoneData.amh && hormoneData.amh > 4.5) {
    labScore += 4;
    hasLabData = true;
    keyContributingFactors.push(`Elevated Anti-Müllerian Hormone (AMH: ${hormoneData.amh} ng/mL), correlating with polycystic ovarian morphology`);
  }

  // If no labs were entered, redistribute proportionally based on clinical symptoms + cycle
  if (!hasLabData) {
    // Pro-rate clinical features to ensure unentered optional labs do not unfairly mask obvious clinical presentation
    const clinicalIntensity = (cycleScore / 30) * 10 + (symptomScore / 30) * 10;
    labScore = Math.round(clinicalIntensity * 0.5);
  } else {
    labScore = Math.min(20, labScore);
  }

  // 5. Lifestyle Factors (0 to 10)
  let lifestyleScore = 0;
  if (lifestyleData.stressLevel === 'severe' || lifestyleData.stressLevel === 'high') {
    lifestyleScore += 4;
  }
  if (lifestyleData.sleepHours < 6) {
    lifestyleScore += 3;
  }
  if (lifestyleData.physicalActivityLevel === 'sedentary') {
    lifestyleScore += 3;
  }
  lifestyleScore = Math.min(10, lifestyleScore);

  const baseScore = 0;
  const totalScore = Math.min(100, Math.max(0, baseScore + bmiScore + cycleScore + symptomScore + labScore + lifestyleScore));

  // Determine Risk Category
  let riskCategory: RiskCategory = 'Low';
  if (totalScore >= 65) {
    riskCategory = 'High';
  } else if (totalScore >= 30) {
    riskCategory = 'Moderate';
  } else {
    riskCategory = 'Low';
  }

  // Determine Dominant Symptom Pattern / Clinical Profile
  let dominantPattern = 'Low Symptom Presentation';
  let patternDescription = 'Responses indicate standard cycle regularity and minimal classic androgenic or metabolic markers.';

  if (riskCategory === 'High') {
    if (androgenCount >= 2 && cycleScore >= 18) {
      dominantPattern = 'Classic Ovulatory & Hyperandrogenic Pattern';
      patternDescription = 'Combines frequent menstrual irregularity with multiple signs of clinical or biochemical androgen excess.';
    } else if (bmiScore >= 5 && (symptoms.skinDarkeningAcanthosis || (hormoneData.fastingInsulin && hormoneData.fastingInsulin > 12))) {
      dominantPattern = 'Metabolic & Insulin-Sensitive Phenotype';
      patternDescription = 'Predominant metabolic markers including weight fluctuations, insulin markers, and cycle irregularity.';
    } else {
      dominantPattern = 'Ovulatory Dysfunction-Predominant Profile';
      patternDescription = 'Primary indicators center on persistent irregular or missed cycles accompanied by secondary symptoms.';
    }
  } else if (riskCategory === 'Moderate') {
    if (cycleScore >= 15) {
      dominantPattern = 'Irregular Menstrual Pattern with Mild Markers';
      patternDescription = 'Noted variations in cycle timing alongside isolated physical or lifestyle risk markers.';
    } else if (androgenCount >= 1) {
      dominantPattern = 'Isolated Dermatological / Androgenic Features';
      patternDescription = 'Notable presence of acne or hair distribution changes with relatively preserved menstrual regularity.';
    } else {
      dominantPattern = 'General Lifestyle & Metabolic Consideration';
      patternDescription = 'Moderate risk driven primarily by lifestyle pacing, sleep, stress, and weight factors.';
    }
  }

  // Recommendations
  if (riskCategory === 'High') {
    recommendations.push('Schedule an in-person consultation with a gynecologist or endocrinologist for comprehensive clinical evaluation.');
    recommendations.push('Consider requesting pelvic ultrasound imaging and comprehensive fasting hormonal / metabolic lab panels.');
    recommendations.push('Maintain an ongoing daily menstrual and symptom log to share with your physician.');
  } else if (riskCategory === 'Moderate') {
    recommendations.push('Continue tracking cycle dates consistently for at least 3 to 6 months to establish long-term patterns.');
    recommendations.push('Discuss observed symptom variations during your next routine gynecological or primary care check-up.');
    recommendations.push('Focus on balanced whole-food nutrition and consistent sleep hygiene to support hormonal rhythm.');
  } else {
    recommendations.push('Continue regular menstrual tracking to build your personal baseline history.');
    recommendations.push('Maintain proactive lifestyle habits including balanced nutrition, physical activity, and stress management.');
  }

  const breakdown: ScreeningScoreBreakdown = {
    baseScore,
    bmiScore,
    cycleScore,
    symptomScore,
    labScore,
    lifestyleScore,
    totalScore,
  };

  return {
    riskScore: totalScore,
    riskCategory,
    dominantPattern,
    patternDescription,
    breakdown,
    keyContributingFactors,
    recommendations,
    calculatedAt: new Date().toISOString(),
    disclaimer:
      'This result is a rule-based PCOS Screening Estimate and is NOT a medical diagnosis. OvaShield is an educational and monitoring platform. Only a qualified healthcare professional can diagnose PCOS through comprehensive clinical evaluation, pelvic imaging, and laboratory testing.',
  };
}
