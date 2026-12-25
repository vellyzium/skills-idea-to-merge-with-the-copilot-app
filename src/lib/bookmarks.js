export const STORAGE_KEY = 'mona-bookmarks';
export const COUNTER_KEY = 'mona-bookmark-counter';

export function normalizeUrl(value) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return null;

  const withScheme = /^[a-z][a-z\d+\-.]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'http:' && url.protocol !== 'https:' || !url.hostname) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function parseStoredBookmarks(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry) => {
      if (entry === null || typeof entry !== 'object') return [];
      if (typeof entry.url !== 'string' || typeof entry.slug !== 'string') return [];
      if (!/^mona-[a-z\d]+$/i.test(entry.slug)) return [];

      const url = entry.url.trim();
      return normalizeUrl(url) ? [{ url, slug: entry.slug }] : [];
    });
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function encodeBase62(value) {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let remaining = Math.max(0, Math.floor(value));
  if (remaining === 0) return '0';

  let encoded = '';
  while (remaining > 0) {
    encoded = alphabet[remaining % 62] + encoded;
    remaining = Math.floor(remaining / 62);
  }
  return encoded;
}

export function nextSlug(counter) {
  return `mona-${encodeBase62(Math.max(0, Math.floor(counter)))}`;
}
