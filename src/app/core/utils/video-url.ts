/** Retorna ID de vídeo do YouTube a partir da URL ou null. */
export function extractYoutubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.replace('www.', '').includes('youtu.be')) {
      return u.pathname.replace('/', '').split('/')[0] || null;
    }
    const host = u.hostname.replace('www.', '');
    if (host.includes('youtube.com')) {
      if (u.pathname === '/watch') {
        return u.searchParams.get('v');
      }
      const parts = u.pathname.split('/');
      const idx = parts.indexOf('embed');
      if (idx >= 0 && parts[idx + 1]) return parts[idx + 1];
    }
    return null;
  } catch {
    return null;
  }
}

export function looksLikeVideoFile(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?|$)/i.test(url);
}
