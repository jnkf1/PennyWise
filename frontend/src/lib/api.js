import { Platform } from "react-native";

// Address of the backend.
// Set EXPO_PUBLIC_API_URL in frontend/.env to change it (see .env.example).
// Without it, the Android emulator uses 10.0.2.2, which is how an emulator
// reaches the computer it runs on, and everything else uses localhost.
const defaultUrl = Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";

export const API_URL = process.env.EXPO_PUBLIC_API_URL || defaultUrl;

// Give up on a request after this long, so the app never waits forever.
const TIMEOUT_MS = 10000;

// Sends one request to the backend and returns the JSON it answers with.
//   path:    for example "/transactions" or "/transactions/5"
//   options: { method, body, token }
// If the backend answers with an error, this throws an Error whose message
// is the backend's message and whose status is the HTTP status code.
export async function apiRequest(path, options = {}) {
  const headers = {};

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  // Protected routes need the login token in the Authorization header
  if (options.token) {
    headers["Authorization"] = "Bearer " + options.token;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(API_URL + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (fetchError) {
    // fetch only throws when no answer came back at all.
    // Print the real reason in the Expo terminal, to help find the cause.
    console.warn("Request failed:", options.method || "GET", API_URL + path, "-", fetchError.message);
    const error = new Error("Could not reach the server. Check your connection and try again.");
    error.status = 0;
    throw error;
  } finally {
    clearTimeout(timer);
  }

  // 204 means it worked and there is nothing to read (used by DELETE)
  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data && data.error ? data.error : "Something went wrong. Please try again.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}
