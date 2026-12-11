const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

/**
 * Optional backend API client. Fails gracefully in offline single-player mode.
 */
export async function syncProgressionRequest(path, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    // Offline fallback: single-player uses LocalStorage seamlessly
    return null;
  }
}
