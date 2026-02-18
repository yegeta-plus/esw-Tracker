
import { GoogleGenAI } from "@google/genai";
import { Task } from "../types";

export async function analyzeTasks(tasks: Task[]): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-flash-preview';

  const taskSummary = tasks.map(t => (
    `- ${t.company} / ${t.applicationName} (${t.applicationNumber || 'No App No.'}): "${t.name}". Status: ${t.status}, Price: ${t.totalPrice} ETB, Ref: ${t.referenceNumber}`
  )).join('\n');

  const prompt = `
    You are an expert consultant for the Ethiopia Electronic Single Window (eSW) system.
    Analyze the following list of active applications and provide:
    1. A summary of the current workload.
    2. Identification of potential bottlenecks (e.g., items stuck in "Under Review" for too long).
    3. Financial summary (total value in ETB).
    4. Actionable advice for the user to finalize the "Approved" items and reach the "Paid" status.
    
    Mention specific companies if they have multiple pending items or large values.

    Tasks:
    ${taskSummary || 'No tasks currently available.'}
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: "You are a professional Ethiopian logistics and customs expert. Keep responses concise, helpful, and professional.",
      },
    });

    return response.text || "Unable to generate analysis at this time.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Error connecting to AI assistant. Please check your connection.";
  }
}
