type Tokens = { accessToken: string; refreshToken: string };

function isInstalledApp() {
  return typeof window !== "undefined" && (
    window.matchMedia("(display-mode: standalone)").matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  const token = sessionStorage.getItem("accessToken");
  if (token) return token;
  if (!isInstalledApp()) return null;
  const saved = localStorage.getItem("pwaAccessToken");
  const refresh = localStorage.getItem("pwaRefreshToken");
  if (saved && refresh) {
    sessionStorage.setItem("accessToken", saved);
    sessionStorage.setItem("refreshToken", refresh);
    return saved;
  }
  return null;
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;
  getAccessToken();
  return sessionStorage.getItem("refreshToken");
}

export function saveAuthTokens({ accessToken, refreshToken }: Tokens) {
  sessionStorage.setItem("accessToken", accessToken);
  sessionStorage.setItem("refreshToken", refreshToken);
  if (isInstalledApp()) {
    localStorage.setItem("pwaAccessToken", accessToken);
    localStorage.setItem("pwaRefreshToken", refreshToken);
  }
}

export function clearAuthTokens() {
  sessionStorage.removeItem("accessToken");
  sessionStorage.removeItem("refreshToken");
  localStorage.removeItem("pwaAccessToken");
  localStorage.removeItem("pwaRefreshToken");
  navigator.serviceWorker?.controller?.postMessage("CLEAR_PRIVATE_CACHE");
}
