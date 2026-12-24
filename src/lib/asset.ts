/**
 * Resolve a file placed in public/ against a Vite base URL.
 * Keeps leading slashes consistent so `/` and `/Portofolio/` both work.
 */
export function resolveAsset(path: string, base: string): string {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
