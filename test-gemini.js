import { GoogleGenAI } from "@google/genai";

async function run() {
  try {
    const ai = new GoogleGenAI({ apiKey: "AIzaSyFakeKeyThisIsJustATestFakeKey123" });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Ping",
    });
    console.log("Success:", response.text);
  } catch (e) {
    console.log("Status:", e.status);
    console.log("Name:", e.name);
    console.log("Message:", e.message);
  }
}
run();
