import { validateGeminiKey } from './src/services/geminiService.js';

// Setting env to development to trigger the console.logs
process.env.NODE_ENV = 'development';

async function run() {
  try {
    // Testing with a dummy key
    await validateGeminiKey("AIzaSyFakeKeyThisIsJustATestFakeKey123");
  } catch (err) {
    console.log("Captured Application Error:");
    console.log(err.message);
  }
}
run();
