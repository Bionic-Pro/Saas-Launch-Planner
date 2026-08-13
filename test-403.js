import { GoogleGenAI } from "@google/genai";
async function run() {
  const ai = new GoogleGenAI({ apiKey: "AIzaSyFakeKeyThisIsJustATestFakeKey123" });
  try {
    await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Ping. Reply with 'Pong'."
    });
  } catch (e) {
    console.log("Error status:", e.status);
    console.log("Error name:", e.name);
    console.log("Error message:", e.message);
  }
}
run();
