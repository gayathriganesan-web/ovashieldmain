import jsPDF from 'jspdf';
import { Assessment } from '../types';

export function generatePCOSPDFReport(assessment: Assessment) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const primaryGreen = [5, 150, 105]; // #059669
  const darkSlate = [30, 41, 59]; // #1e293b
  const lightLavender = [243, 232, 255]; // #f3e8ff
  const lavenderBorder = [192, 132, 252]; // #c084fc
  const grayText = [100, 116, 139]; // #64748b

  let y = 18;

  // Header Banner
  doc.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
  doc.rect(14, y, 182, 20, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('OvaShield — PCOS Health Screening Dossier', 20, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Confidential Screening & Educational Report • Document ID: ' + assessment.id, 20, y + 15);

  y += 26;

  // Patient & Assessment Meta Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, 182, 24, 2, 2, 'FD');

  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Patient: ${assessment.patientName}`, 18, y + 7);
  doc.text(`Assessment Date: ${assessment.assessmentDate}`, 110, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Age: ${assessment.age} yrs  |  Height: ${assessment.heightCm} cm  |  Weight: ${assessment.weightKg} kg`, 18, y + 14);
  doc.text(`BMI: ${assessment.bmi} kg/m²  |  Generated: ${new Date().toLocaleDateString()}`, 18, y + 20);

  y += 30;

  // Screening Result Box
  const isHigh = assessment.screeningResult.riskCategory === 'High';
  const isMod = assessment.screeningResult.riskCategory === 'Moderate';
  
  if (isHigh) {
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(248, 113, 113);
  } else if (isMod) {
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(251, 191, 36);
  } else {
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(52, 211, 153);
  }

  doc.roundedRect(14, y, 182, 28, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('DETERMINISTIC PCOS SCREENING ESTIMATE', 18, y + 7);

  doc.setFontSize(14);
  if (isHigh) doc.setTextColor(220, 38, 38);
  else if (isMod) doc.setTextColor(217, 119, 6);
  else doc.setTextColor(5, 150, 105);

  doc.text(`${assessment.screeningResult.riskCategory} Risk Profile (${assessment.screeningResult.riskScore}/100)`, 18, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text(`Pattern Identified: ${assessment.screeningResult.dominantPattern}`, 18, y + 21);
  doc.text(`Description: ${assessment.screeningResult.patternDescription}`, 18, y + 25);

  y += 34;

  // Score Component Breakdown Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('Screening Score Breakdown', 14, y);
  y += 4;

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, 182, 7, 'F');
  doc.setFontSize(8);
  doc.text('Component', 18, y + 5);
  doc.text('Category Max', 90, y + 5);
  doc.text('Assigned Sub-Score', 140, y + 5);
  y += 7;

  const breakdownRows = [
    ['Menstrual Dysfunction & Cycle History', '30 pts', `${assessment.screeningResult.breakdown.cycleScore} pts`],
    ['Clinical Symptoms & Hyperandrogenism', '30 pts', `${assessment.screeningResult.breakdown.symptomScore} pts`],
    ['Endocrine Lab Values & Hormone Ratios', '20 pts', `${assessment.screeningResult.breakdown.labScore} pts`],
    ['BMI & Metabolic Correlation', '10 pts', `${assessment.screeningResult.breakdown.bmiScore} pts`],
    ['Lifestyle Pacing (Sleep, Stress, Activity)', '10 pts', `${assessment.screeningResult.breakdown.lifestyleScore} pts`],
  ];

  doc.setFont('helvetica', 'normal');
  breakdownRows.forEach(row => {
    doc.text(row[0], 18, y + 5);
    doc.text(row[1], 90, y + 5);
    doc.text(row[2], 140, y + 5);
    doc.setDrawColor(241, 245, 249);
    doc.line(14, y + 6.5, 196, y + 6.5);
    y += 6.5;
  });

  y += 6;

  // Key Contributing Factors & Labs
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  doc.text('Key Contributing Factors', 14, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
  
  assessment.screeningResult.keyContributingFactors.slice(0, 4).forEach(factor => {
    doc.text(`• ${factor}`, 18, y);
    y += 4.5;
  });

  y += 4;

  // AI-Powered Educational Explanation & Questions
  if (assessment.aiExplanation) {
    doc.setFillColor(lightLavender[0], lightLavender[1], lightLavender[2]);
    doc.setDrawColor(lavenderBorder[0], lavenderBorder[1], lavenderBorder[2]);
    doc.roundedRect(14, y, 182, 38, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(126, 34, 206); // Purple 700
    doc.text('AI-POWERED EDUCATIONAL EXPLANATION', 18, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    
    // Split text to fit box
    const summaryLines = doc.splitTextToSize(assessment.aiExplanation.summary, 172);
    doc.text(summaryLines.slice(0, 3), 18, y + 12);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(126, 34, 206);
    doc.text('Suggested Questions to Discuss with Your Healthcare Provider:', 18, y + 23);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    let qY = y + 28;
    assessment.aiExplanation.questionsForDoctor.slice(0, 2).forEach(q => {
      doc.text(`- ${q}`, 18, qY);
      qY += 4;
    });

    y += 44;
  }

  // Medical Safety Disclaimer Footer
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, 182, 16, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(220, 38, 38);
  doc.text('MANDATORY CLINICAL SAFETY DISCLAIMER:', 18, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(grayText[0], grayText[1], grayText[2]);
  const disclaimerText =
    'OvaShield provides screening, tracking, educational, and monitoring insights and does not replace professional medical advice, clinical diagnosis, or treatment. PCOS can only be diagnosed by a licensed healthcare provider through physical examination, laboratory testing, and ultrasound imaging.';
  const disclaimerLines = doc.splitTextToSize(disclaimerText, 172);
  doc.text(disclaimerLines, 18, y + 8.5);

  // Save the PDF
  const filename = `OvaShield_Screening_Report_${assessment.patientName.replace(/\s+/g, '_')}_${assessment.assessmentDate}.pdf`;
  doc.save(filename);
}
