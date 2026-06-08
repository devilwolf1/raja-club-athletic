import axios from "axios";
import { getAccessToken, clearSession, getRefreshToken, setSession } from "./auth";
import { API_ROOT, CORE_API } from "./config";

const API = axios.create({
  baseURL: CORE_API,
});

const AUTH_API = axios.create({
  baseURL: API_ROOT,
});

function attachAuth(instance) {
  instance.interceptors.request.use((config) => {
    const url = String(config.url || "");
    if (url.includes("login/") || url.includes("token/refresh")) {
      return config;
    }
    const t = getAccessToken();
    if (t) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${t}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (res) => res,
    async (err) => {
      const original = err.config;
      if (err.response?.status === 401 && !original._retry && getRefreshToken()) {
        original._retry = true;
        try {
          const { data } = await axios.post(`${API_ROOT}token/refresh/`, {
            refresh: getRefreshToken(),
          });
          setSession({
            access: data.access,
            refresh: getRefreshToken(),
            role: localStorage.getItem("jwt_role"),
          });
          original.headers.Authorization = `Bearer ${data.access}`;
          return instance(original);
        } catch (e) {
          clearSession();
          window.location.href = "/login";
        }
      }
      return Promise.reject(err);
    }
  );
}

attachAuth(API);
attachAuth(AUTH_API);

/* ---------------- AUTH ---------------- */

export const login = (username, password) =>
  AUTH_API.post("login/", {
    username,
    password,
  });

/* ---------------- ME / GOVERNANCE ---------------- */

export const getMe = () => API.get("governance/me/");

export const listDecisions = () => API.get("governance/decisions/");

export const createDecision = (payload) => API.post("governance/decisions/", payload);

export const approveDecision = (id, status) =>
  API.patch(`governance/decisions/${id}/approve/`, { status });

export const listAuditLogs = () => API.get("governance/audit/");

export const listDocuments = () => API.get("governance/documents/");

export const ragChat = (query) => API.post("governance/ai/rag/", { query });

export const getFinancialSummary = () => API.get("governance/financials/");

export const getIntegrationsStatus = () => API.get("governance/integrations/status/");

export const getIntegrationsCalendar = () => API.get("governance/integrations/calendar/");

export const getCoachingStaffEvaluation = (teamId = 1) =>
  API.get(`ai/coaching-staff-evaluation/${teamId}/`);

export const evaluatePlayerCandidate = (payload) =>
  API.post("ai/player-hire-recommendation/", payload);

export const getPlayerHireRecommendation = (playerId, teamId = 1) =>
  API.get(`ai/player-hire-recommendation/${playerId}/`, {
    params: { team_id: teamId },
  });

/** Returns blob when PDF available; otherwise JSON error from server */
export const downloadBoardPackPdf = () =>
  API.get("governance/board-pack/pdf/", { responseType: "blob" });

/* ---------------- DASHBOARD ---------------- */

export const getDashboard = (teamId) => API.get(`dashboard/${teamId}/`);

/* ---------------- PLAYERS / SQUAD ---------------- */

export const getPlayers = () => API.get("players/");

export const getTeams = () => API.get("teams/");

export const getPositions = () => API.get("positions/");

/* ---------------- TRANSFER TARGETS ---------------- */

export const listTransferTargets = () => API.get("transfer-targets/");

export const updateTransferTarget = (id, payload) =>
  API.patch(`transfer-targets/${id}/`, payload);

export default API;
