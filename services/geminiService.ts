import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to get a simple suggestion or motivation
export const getGeminiSuggestion = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a friendly, encouraging, and aesthetic lifestyle planner assistant. Keep responses concise, supportive, and 'girly' in tone (use emojis like ✨, 🌸, 💖).",
      }
    });
    return response.text || "Keep blooming! 🌸";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Sorry bestie, I couldn't connect to the sparkles right now! ✨";
  }
};

// Helper to breakdown a task or suggest habits structured as JSON
export const getStructuredSuggestions = async (context: string, type: 'habits' | 'subtasks'): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Please suggest 3-5 ${type} based on this context: "${context}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });
    
    if (response.text) {
        const data = JSON.parse(response.text);
        return data.items || [];
    }
    return [];
  } catch (error) {
    console.error("Gemini Structure Error:", error);
    return [];
  }
};

// Generate a daily schedule based on tasks
export const generateDailySchedule = async (tasks: string[]): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a cute, aesthetic daily schedule (morning to night) incorporating these tasks: ${tasks.join(', ')}. Add breaks and self-care moments! Format as a clean list with time blocks.`,
      config: {
        systemInstruction: "You are a personal planner. Create a timeline schedule using emojis. Keep it concise.",
      }
    });
    return response.text || "Could not plan today, but you got this! 💖";
  } catch (error) {
    console.error("Gemini Schedule Error:", error);
    return "Oopsy, planner is napping! 💤";
  }
};