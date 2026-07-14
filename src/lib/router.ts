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
  | { page: 'admin-breaking' }
  | { page: 'admin-short-news' }
  | { page: 'admin-poster-news' }
  | { page: 'admin-pdfs' }
  | { page: 'admin-categories' };

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '') || '';
  const parts = path.split('/').filter(Boolean);

  if (parts[0] === 'admin') {
    if (!parts[1]) return { page: 'admin-dashboard' };
    if (parts[1] === 'login') return { page: 'admin-login' };
    if (parts[1] === 'articles' && parts[2] === 'new') return { page: 'admin-article-new' };
    if (parts[1] === 'articles' && parts[2] && parts[3] === 'edit') return { page: 'admin-article-edit', id: parts[2] };
    if (parts[1] === 'articles') return { page: 'admin-articles' };
    if (parts[1] === 'breaking') return { page: 'admin-breaking' };
    if (parts[1] === 'short-news') return { page: 'admin-short-news' };
    if (parts[1] === 'poster-news') return { page: 'admin-poster-news' };
    if (parts[1] === 'pdfs') return { page: 'admin-pdfs' };
    if (parts[1] === 'categories') return { page: 'admin-categories' };
    return { page: 'admin-dashboard' };
  }
  if (parts[0] === 'category' && parts[1]) return { page: 'category', slug: parts[1] };
  if (parts[0] === 'article' && parts[1]) return { page: 'article', id: parts[1] };
  if (parts[0] === 'epaper') return { page: 'epaper' };
  if (parts[0] === 'short-news') return { page: 'short-news' };
  if (parts[0] === 'poster-news') return { page: 'poster-news' };

  return { page: 'home' };
}

export function navigate(path: string) {
  window.location.hash = path;
}
