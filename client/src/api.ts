/** Proxied to Express in dev; nginx in production. */
export const API_BASE = "/team-formation-api";

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${p}`;
}
