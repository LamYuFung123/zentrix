// Base URL for the Express API.
//
// - In local dev, the client (Vite) and server run on different ports, so
//   this defaults to the local server's address.
// - In production (single Docker container on Render), the built client is
//   served by the same Express app as the API, so VITE_API_URL should be
//   set to an empty string at build time and requests fall back to
//   same-origin relative paths (e.g. "/api/bookings").
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5050";
