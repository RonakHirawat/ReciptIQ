// Base URL of the Flask backend. Set VITE_API_URL in .env (locally) or in the
// Vercel project settings (production). Falls back to the local dev server.
export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:5000").replace(/\/+$/, "");

export const apiUrl = (path) => `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
