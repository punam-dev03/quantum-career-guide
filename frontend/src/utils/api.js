import axios from "axios";

// ✅ Vite compatible env
const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

// Axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 45000,
  headers: { "Content-Type": "application/json" },
});

// ─── Request Interceptor ─────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "Network error";

    console.error("API Error:", message); // ✅ added debug log

    return Promise.reject(new Error(message));
  }
);

// ─── Profile API ─────────────────────────────────────────────────────
export const profileAPI = {
  analyze: (profileData) =>
    api.post("/profile/analyze", profileData),
  get: (userId) => api.get(`/profile/${userId}`),
  update: (userId, data) => api.patch(`/profile/${userId}`, data),
};

// ─── Recommendation API ──────────────────────────────────────────────
export const recommendationAPI = {
  generate: (userId) =>
    api.post("/recommendations/generate", { userId }),
  get: (analysisId) =>
    api.get(`/recommendations/${analysisId}`),
  history: (userId) =>
    api.get(`/recommendations/history/${userId}`),
};

// ─── Roadmap API ─────────────────────────────────────────────────────
export const roadmapAPI = {
  generate: (targetCareer, skillGaps, userLevel) =>
    api.post("/roadmap/generate", {
      targetCareer,
      skillGaps,
      userLevel,
    }),
};

// Default export
export default api;