import { GoogleGenAI, Type } from "@google/genai";
import { AIRecommendation } from '../types';

// In a real app, this key would come from process.env.API_KEY
// For this demo structure, we assume it's available.
const apiKey = process.env.API_KEY || ''; 

const ai = new GoogleGenAI({ apiKey });

export const getMaterialSettings = async (
  materialDescription: string
): Promise<AIRecommendation | null> => {
  if (!apiKey) {
    console.warn("No API Key provided for Gemini");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `I have a K40 CO2 Laser Cutter (40W). Suggest optimal settings for: ${materialDescription}. 
      The machine uses 'Raster', 'Vector Engrave', or 'Vector Cut'. 
      Speed is in mm/s. Power is in percentage (0-100).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            material: { type: Type.STRING },
            speed: { type: Type.NUMBER, description: "Speed in mm/s" },
            power: { type: Type.NUMBER, description: "Power in percent" },
            mode: { type: Type.STRING, enum: ["RASTER", "VECTOR_ENGRAVE", "VECTOR_CUT"] },
            reasoning: { type: Type.STRING, description: "Brief explanation of why these settings were chosen" }
          },
          required: ["material", "speed", "power", "mode", "reasoning"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIRecommendation;
    }
    return null;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};