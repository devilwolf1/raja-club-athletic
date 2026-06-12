const PRODUCTION_API = "https://raja-club-api.onrender.com/api/";

export const API_ROOT =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production"
    ? PRODUCTION_API
    : "http://localhost:8000/api/");

export const CORE_API = `${API_ROOT}core/`;

export const SHOW_DEMO_LOGIN =
  process.env.REACT_APP_SHOW_DEMO_LOGIN !== "false";
