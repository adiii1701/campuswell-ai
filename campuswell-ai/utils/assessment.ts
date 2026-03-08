import { AssessmentData } from '../types';

/**
 * Get academic status description based on year
 */
export const getAcademicStatusDescription = (year?: number): string => {
  const descriptions: Record<number, string> = {
    1: "First Year Undergraduate (Freshman) - Adjusting to college life, building new social connections",
    2: "Second Year Undergraduate (Sophomore) - Navigating academic decisions and major selection",
    3: "Third Year Undergraduate (Junior) - Managing increased coursework and internship pressures",
    4: "Fourth Year Undergraduate (Senior) - Facing graduation anxiety and career uncertainty",
    5: "Graduate Student - Balancing research/thesis, teaching, career planning, and potential financial stress"
  };
  return year ? descriptions[year] || "Student" : "Student";
};

/**
 * Calculate risk score based on assessment data
 */
export const calculateRiskScore = (data: AssessmentData): number => {
  let score = 0;
  score += (data.stressLevel || 0) * 1.5;
  score += (data.anxietyLevel || 0) * 1.5;
  score += (6 - (data.sleepQuality || 5)) * 1.2;
  score += (data.academicPressure || 0) * 1.0;
  score += (6 - (data.socialSupport || 5)) * 1.3;
  return Math.min(Math.round(score), 10);
};

/**
 * Build a simple textual visualization of key risk factors
 * Higher bars generally mean more concern; for social support,
 * lower bars mean less support (more concern).
 */
export const getRiskVisualization = (data: AssessmentData): string => {
  const bar = (value?: number): string => {
    const v = Math.max(0, Math.min(5, value ?? 0));
    return '█'.repeat(v) + '░'.repeat(5 - v);
  };

  const invBar = (value?: number): string => {
    // Invert so lower support shows as higher concern
    if (value == null) return '░░░░░';
    const inverted = Math.max(0, Math.min(5, 6 - value));
    return '█'.repeat(inverted) + '░'.repeat(5 - inverted);
  };

  const lines: string[] = [];
  lines.push('Risk snapshot (more bars = more concern):');
  if (data.stressLevel != null) {
    lines.push(`- Stress:          ${bar(data.stressLevel)}  (${data.stressLevel}/5)`);
  }
  if (data.anxietyLevel != null) {
    lines.push(`- Anxiety:         ${bar(data.anxietyLevel)}  (${data.anxietyLevel}/5)`);
  }
  if (data.sleepQuality != null) {
    lines.push(`- Sleep difficulty:${bar(6 - data.sleepQuality)}  (quality ${data.sleepQuality}/5)`);
  }
  if (data.academicPressure != null) {
    lines.push(`- Academic pressure: ${bar(data.academicPressure)}  (${data.academicPressure}/5)`);
  }
  if (data.socialSupport != null) {
    lines.push(`- Low social support: ${invBar(data.socialSupport)}  (satisfaction ${data.socialSupport}/5)`);
  }

  return lines.join('\n');
};

/**
 * Calculate GAD-7 anxiety score (0–21) and category
 */
export const calculateGad7Score = (data: AssessmentData): { score: number; category: 'minimal' | 'mild' | 'moderate' | 'severe' | 'not_assessed' } => {
  const values = [
    data.gad1 ?? 0,
    data.gad2 ?? 0,
    data.gad3 ?? 0,
    data.gad4 ?? 0,
    data.gad5 ?? 0,
    data.gad6 ?? 0,
    data.gad7 ?? 0,
  ];
  const score = values.reduce((sum, v) => sum + v, 0);
  if (values.every(v => v === 0)) {
    return { score, category: 'not_assessed' };
  }
  if (score <= 4) return { score, category: 'minimal' };
  if (score <= 9) return { score, category: 'mild' };
  if (score <= 14) return { score, category: 'moderate' };
  return { score, category: 'severe' };
};

/**
 * Calculate PHQ-9 depression score (0–27) and category
 */
export const calculatePhq9Score = (data: AssessmentData): { score: number; category: 'minimal' | 'mild' | 'moderate' | 'moderately_severe' | 'severe' | 'not_assessed' } => {
  const values = [
    data.phq1 ?? 0,
    data.phq2 ?? 0,
    data.phq3 ?? 0,
    data.phq4 ?? 0,
    data.phq5 ?? 0,
    data.phq6 ?? 0,
    data.phq7 ?? 0,
    data.phq8 ?? 0,
    data.phq9 ?? 0,
  ];
  const score = values.reduce((sum, v) => sum + v, 0);
  if (values.every(v => v === 0)) {
    return { score, category: 'not_assessed' };
  }
  if (score <= 4) return { score, category: 'minimal' };
  if (score <= 9) return { score, category: 'mild' };
  if (score <= 14) return { score, category: 'moderate' };
  if (score <= 19) return { score, category: 'moderately_severe' };
  return { score, category: 'severe' };
};
