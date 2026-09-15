import { test } from 'node:test';
import assert from 'node:assert';
import { mapGeminiError } from './aiService.js';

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
  assert.strictEqual(res.message, "This API key is invalid or no longer active.");
});

test('401 authentication failure', () => {
  const err = { status: 401, message: "Unauthorized" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "This API key is invalid or no longer active.");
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
  assert.strictEqual(res.message, "The key is blocked for the current website origin.");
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
  assert.strictEqual(res.message, "API access is unavailable from the current request location.");
});

test('generic 403 PERMISSION_DENIED', () => {
  const err = { status: 403, message: "Permission Denied" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "This key does not have permission to access the API or selected model.");
});

test('404 model not found', () => {
  const err = { status: 404, message: "models/gemini-2.5-flash not found" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "The configured model is unavailable for this project.");
});

test('429 RESOURCE_EXHAUSTED', () => {
  const err = { status: 429, message: "Quota exceeded" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "The API quota has been reached or billing is missing. Check your provider dashboard.");
});

test('timeout', () => {
  const err = { message: "TIMEOUT" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "The provider did not respond within the allowed time.");
});

test('CORS/network failure', () => {
  const err = { message: "Failed to fetch" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "Could not reach the provider. This may be caused by network restrictions or a proxy failure.");
});

test('unknown error', () => {
  const err = { status: 500, message: "Internal server error" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "The provider is currently experiencing an outage or server error.");
});

test('malformed proxy error', () => {
  const err = { status: 502, message: "Provider returned invalid plan schema" };
  const res = mapGeminiError(err);
  assert.strictEqual(res.message, "Provider returned invalid plan schema");
});
