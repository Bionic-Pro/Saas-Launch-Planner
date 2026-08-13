import { GoogleGenAI } from "@google/genai";
async function run() {
  const ai = new GoogleGenAI({ apiKey: "AIzaSyFakeKeyThisIsJustATestFakeKey123" });
  try {
    await ai.models.generateContent({
      model: "non-existent-model-123",
      contents: "Ping",
    });
  } catch (e) {
    console.log("Status:", e.status);
    console.log("Message:", e.message);
  }
}
run();
