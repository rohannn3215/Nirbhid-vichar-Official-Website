export type Route =
  | { page: 'home' }
  | { page: 'category'; slug: string }
  | { page: 'article'; id: string }
  | { page: 'epaper' }
  | { page: 'short-news' }
  | { page: 'poster-news' }
  | { page: 'admin-login' }
  | { page: 'admin-dashboard' }
  | { page: 'admin-articles' }
  | { page: 'admin-article-new' }
  | { page: 'admin-article-edit'; id: string }
  | { page: 'admin-short-news' }
  | { page: 'admin-poster-news' }
  | { page: 'admin-pdfs' }
  | { page: 'admin-categories' }
  | { page: 'admin-partners' }
  | { page: 'privacy-policy' }
  | { page: 'terms-conditions' }
  | { page: 'disclaimer' }
  | { page: 'cookie-policy' }
  | { page: 'about-us' }
  | { page: 'partners' }
  | { page: 'contact-us' };

export function parsePathOrHash(pathname: string, hash: string): Route {
  let rawPath = '';

  // Handle explicit home hashes (# or #/)
  if (hash === '#' || hash === '#/') {
    return { page: 'home' };
  }

  const cleanHash = hash ? hash.replace(/^#\/?/, '').split('?')[0].trim() : '';
  if (cleanHash) {
    rawPath = cleanHash;
  } else {
    rawPath = pathname.replace(/^\//, '').split('?')[0];
  }

  const parts = rawPath.split('/').filter(Boolean);

  if (parts.length === 0) return { page: 'home' };

  if (parts[0] === 'admin') {
    if (!parts[1]) return { page: 'admin-dashboard' };
    if (parts[1] === 'login') return { page: 'admin-login' };
    if (parts[1] === 'articles' && parts[2] === 'new') return { page: 'admin-article-new' };
    if (parts[1] === 'articles' && parts[2] && parts[3] === 'edit') return { page: 'admin-article-edit', id: parts[2] };
    if (parts[1] === 'articles') return { page: 'admin-articles' };
    if (parts[1] === 'breaking') return { page: 'admin-dashboard' };
    if (parts[1] === 'short-news') return { page: 'admin-short-news' };
    if (parts[1] === 'poster-news') return { page: 'admin-poster-news' };
    if (parts[1] === 'pdfs') return { page: 'admin-pdfs' };
    if (parts[1] === 'categories') return { page: 'admin-categories' };
    if (parts[1] === 'partners') return { page: 'admin-partners' };
    return { page: 'admin-dashboard' };
  }
  if (parts[0] === 'category' && parts[1]) return { page: 'category', slug: parts[1] };
  if (parts[0] === 'article' && parts[1]) return { page: 'article', id: parts[1] };
  if (parts[0] === 'epaper') return { page: 'epaper' };
  if (parts[0] === 'short-news') return { page: 'short-news' };
  if (parts[0] === 'poster-news') return { page: 'poster-news' };
  if (parts[0] === 'partners') return { page: 'partners' };
  if (parts[0] === 'privacy-policy') return { page: 'privacy-policy' };
  if (parts[0] === 'terms-conditions') return { page: 'terms-conditions' };
  if (parts[0] === 'disclaimer') return { page: 'disclaimer' };
  if (parts[0] === 'cookie-policy') return { page: 'cookie-policy' };
  if (parts[0] === 'about-us') return { page: 'about-us' };
  if (parts[0] === 'contact-us') return { page: 'contact-us' };

  return { page: 'home' };
}

export function parseHash(hash: string): Route {
  return parsePathOrHash(window.location.pathname, hash);
}

export function getArticleUrl(id: string): string {
  const origin = typeof window !== 'undefined' && window.location.origin ? window.location.origin : 'https://nirbhidvichar.com';
  return `${origin}/article/${id}`;
}

export function navigate(path: string) {
  if (path === '/' || path === '#/' || path === '#' || path === '') {
    window.history.pushState(null, '', '/');
    if (window.location.hash) {
      window.history.replaceState(null, '', '/');
    }
    window.dispatchEvent(new Event('appnavigation'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (path.startsWith('#/') || path.startsWith('#')) {
    window.location.hash = path;
  } else {
    const formattedPath = path.startsWith('/') ? path : `/${path}`;
    window.history.pushState(null, '', formattedPath);
    window.dispatchEvent(new Event('appnavigation'));
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
