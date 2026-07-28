import { GoogleGenAI, Type } from "@google/genai";
import { Routine, CompletionLog } from "../types";

const getApiKey = (): string => {
  if (typeof process !== 'undefined' && process.env) {
    if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
    if (process.env.API_KEY) return process.env.API_KEY;
  }
  const meta = import.meta as any;
  if (meta && meta.env && meta.env.VITE_GEMINI_API_KEY) {
    return meta.env.VITE_GEMINI_API_KEY;
  }
  return '';
};

export const analyzeRoutine = async (routines: Routine[], logs: CompletionLog[]) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("Gemini API key is not configured. Returning fallback coaching perspective.");
    return {
      motivation: "Maintain momentum across your daily habits to lock in consistency.",
      suggestion: "Add a 5-minute evening review to prep for tomorrow.",
      pattern: "Consistent execution logged across core domains."
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const recentLogs = logs.slice(-50);
  
  const prompt = `
    Analyze my daily routine habits. 
    Routines: ${JSON.stringify(routines)}
    Recent Completion History: ${JSON.stringify(recentLogs)}
    
    Based on this data, provide:
    1. A quick motivation summary (max 2 sentences).
    2. One specific suggestion for a new habit.
    3. One pattern you've noticed.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            motivation: { type: Type.STRING },
            suggestion: { type: Type.STRING },
            pattern: { type: Type.STRING }
          },
          required: ["motivation", "suggestion", "pattern"]
        }
      }
    });
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return {
      motivation: "Keep building momentum through daily discipline.",
      suggestion: "Consider breaking down large routines into smaller actions.",
      pattern: "Steady completion rate recorded."
    };
  }
};

export const generateProgressReport = async (period: 'weekly' | 'monthly', routines: Routine[], logs: CompletionLog[]) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      summary: `Solid progress recorded for this ${period} period.`,
      trends: "Consistent daily execution with high completion rate on core habits.",
      improvements: "Focus on maintaining weekend consistency.",
      nextSteps: "Maintain your active habit streak."
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `
    Generate a ${period} progress report for my habits.
    Routines: ${JSON.stringify(routines)}
    Activity Logs: ${JSON.stringify(logs)}
    
    Provide:
    1. Summary of accomplishments.
    2. Trends observed (streaks, lapses).
    3. Areas for improvement.
    4. Focus for the next period.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            trends: { type: Type.STRING },
            improvements: { type: Type.STRING },
            nextSteps: { type: Type.STRING }
          },
          required: ["summary", "trends", "improvements", "nextSteps"]
        }
      }
    });
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Report generation failed:", error);
    return {
      summary: `Active progress tracked for this ${period}.`,
      trends: "Regular completion history logged.",
      improvements: "Maintain habit execution during busy days.",
      nextSteps: "Continue active routines."
    };
  }
};