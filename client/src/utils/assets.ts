/**
 * Resolves public asset paths safely on both root (`/`) and GitHub Pages subpaths (`/<repo-name>/`).
 */
export function assetUrl(path?: string | null): string {
  if (!path) return '';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${cleanBase}${cleanPath}`;
}

export const IS_STATIC_MODE = import.meta.env.VITE_STATIC_MODE === 'true';

/**
 * Generates a shareable invitation URL matching either HashRouter (GitHub Pages) or BrowserRouter (server).
 */
export function buildInvitationUrl(
  slug: string,
  guestName?: string,
  paramKey: 'to' | 'dear' | 'kepada' = 'to'
): string {
  const origin = window.location.origin;
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const query = guestName ? `?${paramKey}=${encodeURIComponent(guestName)}` : '';
  if (IS_STATIC_MODE) {
    return `${origin}${cleanBase}#/u/${slug}${query}`;
  }
  return `${origin}${cleanBase}u/${slug}${query}`;
}
