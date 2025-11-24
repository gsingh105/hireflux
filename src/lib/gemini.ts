// src/lib/gemini.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

interface GenerateReportParams {
  transcript: string;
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
    requirements: string;
  };
}

export async function generateInterviewReport(params: GenerateReportParams) {
  const { transcript, candidate, job } = params;

  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `
You are an expert HR analyst. Analyze the following interview transcript and provide a detailed assessment.

**Job Position:** ${job.title}

**Job Requirements:**
${job.requirements}

**Candidate Information:**
- Name: ${candidate.name}
- Experience: ${candidate.experience || "Not provided"}
- Education: ${candidate.education || "Not provided"}
- Skills: ${candidate.skills || "Not provided"}

**Interview Transcript:**
${transcript}

Please provide a comprehensive analysis in the following JSON format:
{
  "summary": "Brief 2-3 sentence summary of the interview",
  "analysis": "Detailed analysis covering: technical skills, communication, experience relevance, cultural fit, strengths and weaknesses",
  "score": 0-100 (numeric score),
  "recommendation": "clear hiring recommendation (Highly Recommended / Recommended / Not Recommended) with reasoning",
  "keyStrengths": ["strength1", "strength2", "strength3"],
  "areasOfConcern": ["concern1", "concern2"],
  "technicalAssessment": "Assessment of technical skills for the role",
  "culturalFit": "Assessment of cultural fit and soft skills"
}

Provide only the JSON response, no additional text.
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse JSON response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Invalid response format from Gemini");
    }
    
    const analysis = JSON.parse(jsonMatch[0]);
    
    return {
      summary: analysis.summary,
      analysis: JSON.stringify({
        keyStrengths: analysis.keyStrengths,
        areasOfConcern: analysis.areasOfConcern,
        technicalAssessment: analysis.technicalAssessment,
        culturalFit: analysis.culturalFit,
        fullAnalysis: analysis.analysis,
      }),
      score: analysis.score,
      recommendation: analysis.recommendation,
    };
  } catch (error) {
    console.error("Error generating report with Gemini:", error);
    throw new Error("Failed to generate AI analysis");
  }
}

export async function generateInterviewQuestions(jobRequirements: string) {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `
Generate 10 relevant interview questions for a position with the following requirements:

${jobRequirements}

Provide questions that assess:
1. Technical skills
2. Experience
3. Problem-solving abilities
4. Cultural fit
5. Motivation

Return as a JSON array of strings: ["question1", "question2", ...]
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Invalid response format");
    }
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Error generating questions:", error);
    return [];
  }
}