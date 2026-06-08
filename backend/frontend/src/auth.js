const TOKEN_KEY = "token";
const REFRESH_KEY = "refresh";
const ROLE_KEY = "jwt_role";

export function setSession({ access, refresh, role }) {
  if (access) localStorage.setItem(TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  if (role) localStorage.setItem(ROLE_KEY, role);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export function getAccessToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function getJwtRole() {
  return localStorage.getItem(ROLE_KEY) || "staff";
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}

export function hasAnyRole(...roles) {
  const r = getJwtRole();
  return roles.includes(r);
}
