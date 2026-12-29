export const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

// Returns the JSON body, or throws. `error.network` is true only if the server is unreachable.
export async function request(path, options = {}) {
  let res, body;
  try {
    res = await fetch(API + path, { ...options, signal: AbortSignal.timeout(5000) });
    body = await res.json();
  } catch {
    const error = new Error(res ? `Bad response (${res.status})` : "Cannot reach the server");
    error.network = !res;
    throw error;
  }
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

export const sendAction = (districtId, action) =>
  request(`/api/districts/${districtId}/action`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action }),
  });
