/**
 * SockJS/STOMP endpoint — same host as REST API.
 * Set VITE_API_URL in .env (e.g. http://192.168.1.5:8080/api) when not using localhost.
 */
export function getWsUrl() {
  const api = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
  const base = String(api).replace(/\/api\/?$/i, '');
  return `${base}/ws`;
}
