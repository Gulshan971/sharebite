const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
let accessToken = localStorage.getItem("sharebite_access_token") || "";
export function setAuthToken(token) {
  accessToken = token || "";
  if (accessToken) localStorage.setItem("sharebite_access_token", accessToken);
  else localStorage.removeItem("sharebite_access_token");
}
async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  if (!(options.body instanceof FormData) && options.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || `Request failed (${response.status})`);
  return data;
}
export const api = {
  login: (payload) => request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/api/auth/me"),
  listDonations: () => request("/api/donations"),
  pendingReviews: () => request("/api/verification/pending"),
  createDonation: (formData) => request("/api/donations", { method: "POST", body: formData }),
  claimDonation: (id) => request(`/api/donations/${id}/claim`, { method: "PATCH" }),
  markCollected: (id) => request(`/api/donations/${id}/collected`, { method: "PATCH" }),
  reviewDonation: (id, payload) => request(`/api/verification/${id}/review`, { method: "POST", body: JSON.stringify(payload) }),
};
export const imageUrl = (path) => path ? `${API_BASE}${path}` : null;
export async function fetchImage(path) {
  if (!path) return null;
  const headers = new Headers();
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  const response = await fetch(`${API_BASE}${path}`, { headers });
  if (!response.ok) throw new Error("Unable to load food photograph.");
  return URL.createObjectURL(await response.blob());
}
