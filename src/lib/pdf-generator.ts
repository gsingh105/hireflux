// src/lib/pdf-generator.ts
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";

interface ReportData {
  candidate: {
    name: string;
    email: string;
    phone: string;
    experience?: string | null;
    education?: string | null;
    skills?: string | null;
  };
  job: {
    title: string;
    description: string;
  };
  interview: {
    createdAt: Date;
    duration?: number | null;
    transcript?: string | null;
    summary?: string | null;
    aiAnalysis?: string | null;
    score?: number | null;
    recommendation?: string | null;
  };
}

export function generateInterviewPDF(data: ReportData): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;

  // Header
  doc.setFillColor(139, 92, 246); // Purple
  doc.rect(0, 0, pageWidth, 30, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text("Interview Report", pageWidth / 2, 18, { align: "center" });

  // Reset text color
  doc.setTextColor(0, 0, 0);
  yPosition = 45;

  // Candidate Information
  doc.setFontSize(16);
  doc.setFont(undefined, "bold");
  doc.text("Candidate Information", 15, yPosition);
  yPosition += 10;

  doc.setFontSize(11);
  doc.setFont(undefined, "normal");
  
  const candidateInfo = [
    ["Name", data.candidate.name],
    ["Email", data.candidate.email],
    ["Phone", data.candidate.phone],
    ["Experience", data.candidate.experience || "Not provided"],
    ["Education", data.candidate.education || "Not provided"],
    ["Skills", data.candidate.skills || "Not provided"],
  ];

  autoTable(doc, {
    startY: yPosition,
    head: [],
    body: candidateInfo,
    theme: "plain",
    styles: { fontSize: 10 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 40 },
      1: { cellWidth: "auto" },
    },
  });

  yPosition = (doc as any).lastAutoTable.finalY + 15;

  // Job Information
  doc.setFontSize(16);
  doc.setFont(undefined, "bold");
  doc.text("Position Applied For", 15, yPosition);
  yPosition += 10;

  doc.setFontSize(11);
  doc.setFont(undefined, "normal");
  
  const jobInfo = [
    ["Position", data.job.title],
    ["Interview Date", format(new Date(data.interview.createdAt), "PPP")],
    ["Duration", data.interview.duration ? `${data.interview.duration} minutes` : "N/A"],
  ];

  autoTable(doc, {
    startY: yPosition,
    body: jobInfo,
    theme: "plain",
    styles: { fontSize: 10 },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 40 },
      1: { cellWidth: "auto" },
    },
  });

  yPosition = (doc as any).lastAutoTable.finalY + 15;

  // Interview Summary
  if (data.interview.summary) {
    doc.setFontSize(16);
    doc.setFont(undefined, "bold");
    doc.text("Interview Summary", 15, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    doc.setFont(undefined, "normal");
    const summaryLines = doc.splitTextToSize(data.interview.summary, pageWidth - 30);
    doc.text(summaryLines, 15, yPosition);
    yPosition += summaryLines.length * 5 + 10;
  }

  // Score and Recommendation
  if (data.interview.score !== null || data.interview.recommendation) {
    // Check if we need a new page
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(16);
    doc.setFont(undefined, "bold");
    doc.text("Assessment", 15, yPosition);
    yPosition += 10;

    if (data.interview.score !== null) {
      doc.setFontSize(12);
      doc.text(`Overall Score: ${data.interview.score}/100`, 15, yPosition);
      
      // Score bar
      const barWidth = 100;
      const scoreWidth = (data.interview.score / 100) * barWidth;
      doc.setFillColor(229, 231, 235); // Gray
      doc.rect(15, yPosition + 3, barWidth, 6, "F");
      doc.setFillColor(139, 92, 246); // Purple
      doc.rect(15, yPosition + 3, scoreWidth, 6, "F");
      
      yPosition += 15;
    }

    if (data.interview.recommendation) {
      doc.setFontSize(11);
      doc.setFont(undefined, "bold");
      doc.text("Recommendation:", 15, yPosition);
      doc.setFont(undefined, "normal");
      
      const recLines = doc.splitTextToSize(data.interview.recommendation, pageWidth - 30);
      doc.text(recLines, 15, yPosition + 6);
      yPosition += recLines.length * 5 + 10;
    }
  }

  // Detailed Analysis
  if (data.interview.aiAnalysis) {
    // Check if we need a new page
    if (yPosition > 220) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(16);
    doc.setFont(undefined, "bold");
    doc.text("Detailed Analysis", 15, yPosition);
    yPosition += 8;

    try {
      const analysis = JSON.parse(data.interview.aiAnalysis);
      doc.setFontSize(10);
      doc.setFont(undefined, "normal");

      // Key Strengths
      if (analysis.keyStrengths && analysis.keyStrengths.length > 0) {
        doc.setFont(undefined, "bold");
        doc.text("Key Strengths:", 15, yPosition);
        yPosition += 6;
        doc.setFont(undefined, "normal");
        
        analysis.keyStrengths.forEach((strength: string, index: number) => {
          const strengthText = `${index + 1}. ${strength}`;
          const lines = doc.splitTextToSize(strengthText, pageWidth - 35);
          doc.text(lines, 20, yPosition);
          yPosition += lines.length * 5;
        });
        yPosition += 5;
      }

      // Areas of Concern
      if (analysis.areasOfConcern && analysis.areasOfConcern.length > 0) {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFont(undefined, "bold");
        doc.text("Areas of Concern:", 15, yPosition);
        yPosition += 6;
        doc.setFont(undefined, "normal");
        
        analysis.areasOfConcern.forEach((concern: string, index: number) => {
          const concernText = `${index + 1}. ${concern}`;
          const lines = doc.splitTextToSize(concernText, pageWidth - 35);
          doc.text(lines, 20, yPosition);
          yPosition += lines.length * 5;
        });
        yPosition += 5;
      }

      // Technical Assessment
      if (analysis.technicalAssessment) {
        if (yPosition > 240) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFont(undefined, "bold");
        doc.text("Technical Assessment:", 15, yPosition);
        yPosition += 6;
        doc.setFont(undefined, "normal");
        
        const techLines = doc.splitTextToSize(analysis.technicalAssessment, pageWidth - 30);
        doc.text(techLines, 15, yPosition);
        yPosition += techLines.length * 5 + 5;
      }

      // Cultural Fit
      if (analysis.culturalFit) {
        if (yPosition > 240) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFont(undefined, "bold");
        doc.text("Cultural Fit:", 15, yPosition);
        yPosition += 6;
        doc.setFont(undefined, "normal");
        
        const culturalLines = doc.splitTextToSize(analysis.culturalFit, pageWidth - 30);
        doc.text(culturalLines, 15, yPosition);
      }
    } catch (error) {
      console.error("Error parsing AI analysis:", error);
    }
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text(
      `Generated on ${format(new Date(), "PPP")} | Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  return doc;
}