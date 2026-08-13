import { test } from 'node:test';
import assert from 'node:assert';
import { mapGeminiError } from './geminiService.js';

test('400 API_KEY_INVALID', () => {
  const err = {
    status: 400,
    message: JSON.stringify({
      error: {
        code: 400,
        message: "API key not valid. Please pass a valid API key.",
        status: "INVALID_ARGUMENT",
        details: [{ reason: "API_KEY_INVALID" }]
      }
    })
  };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "This Gemini API key is invalid or no longer active.");
});

test('401 authentication failure', () => {
  const err = { status: 401, message: "Unauthorized" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "This Gemini API key is invalid or no longer active.");
});

test('403 API_KEY_HTTP_REFERRER_BLOCKED', () => {
  const err = {
    status: 403,
    message: JSON.stringify({
      error: {
        code: 403,
        status: "PERMISSION_DENIED",
        details: [{ reason: "API_KEY_HTTP_REFERRER_BLOCKED" }]
      }
    })
  };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "Google blocked this key for the current website origin. Review the key’s application restrictions in Google Cloud.");
});

test('403 USER_LOCATION_RESTRICTED', () => {
  const err = {
    status: 403,
    message: JSON.stringify({
      error: {
        code: 403,
        status: "PERMISSION_DENIED",
        details: [{ reason: "USER_LOCATION_RESTRICTED" }]
      }
    })
  };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "Gemini API access is unavailable from the current request location.");
});

test('generic 403 PERMISSION_DENIED', () => {
  const err = { status: 403, message: "Permission Denied" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "This key does not have permission to access the Gemini API or selected model.");
});

test('404 model not found', () => {
  const err = { status: 404, message: "models/gemini-2.5-flash not found" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "The configured Gemini model is unavailable for this project.");
});

test('429 RESOURCE_EXHAUSTED', () => {
  const err = { status: 429, message: "Quota exceeded" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "The Gemini API quota has been reached. Try again later or review the project quota.");
});

test('timeout', () => {
  const err = { message: "timeout" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "Google Gemini did not respond within the allowed time.");
});

test('CORS/network failure', () => {
  const err = { message: "Failed to fetch" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "The browser could not reach the Gemini API. This may be caused by network or browser-origin restrictions.");
});

test('unknown error', () => {
  const err = { status: 500, message: "Internal server error" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "Gemini validation failed for an unidentified reason.");
});
