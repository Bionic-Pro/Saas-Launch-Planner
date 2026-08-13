import { GoogleGenAI } from "@google/genai";

async function run() {
  const ai = new GoogleGenAI({ apiKey: "AIzaSyFakeKeyThisIsJustATestFakeKey123" });
  try {
    await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Ping. Reply with 'Pong'.",
      config: { maxOutputTokens: 5 }
    });
  } catch (e) {
    console.log("Error status:", e.status);
    console.log("Error message:", e.message);
  }
}
run();
