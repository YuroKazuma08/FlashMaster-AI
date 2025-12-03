import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const explainCardContent = async (front: string, back: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const model = "gemini-2.5-flash";
    const prompt = `
      I am studying flashcards.
      Front of card: "${front}"
      Back of card: "${back}"
      
      Please provide a concise, helpful explanation or context (maximum 3 sentences) to help me remember the connection between the front and back. 
      If it's a language translation, explain the grammar or usage. 
      If it's a fact, provide a bit of background.
      Keep it encouraging.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "Could not generate explanation.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I couldn't connect to the AI assistant right now.";
  }
};