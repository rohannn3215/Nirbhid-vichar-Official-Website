export interface ArticleDraft {
  title: string;
  excerpt: string;
  content: string;
  image_url: string;
  category_id: string;
  category_ids: string[];
  is_featured: boolean;
  is_breaking: boolean;
  author: string;
  tags: string;
  published_at: string;
  updatedAt: string;
}

export const DRAFT_STORAGE_KEY_NEW = 'nirbhid_article_draft_new';

export function getDraftStorageKey(articleId?: string): string {
  return articleId ? `nirbhid_article_draft_${articleId}` : DRAFT_STORAGE_KEY_NEW;
}

export function hasMeaningfulContent(data: Partial<ArticleDraft> | null | undefined): boolean {
  if (!data) return false;
  const contentText = (data.content || '').replace(/<[^>]*>/g, '').trim();
  return Boolean(
    (data.title && data.title.trim().length > 0) ||
    contentText.length > 0 ||
    (data.excerpt && data.excerpt.trim().length > 0) ||
    (data.image_url && data.image_url.trim().length > 0) ||
    (data.category_ids && data.category_ids.length > 0)
  );
}

export function saveArticleDraft(articleId: string | undefined, data: Partial<ArticleDraft>): void {
  if (typeof window === 'undefined') return;
  if (!hasMeaningfulContent(data)) return;

  try {
    const key = getDraftStorageKey(articleId);
    const draft: ArticleDraft = {
      title: data.title || '',
      excerpt: data.excerpt || '',
      content: data.content || '',
      image_url: data.image_url || '',
      category_id: data.category_id || (data.category_ids?.[0] || ''),
      category_ids: data.category_ids || [],
      is_featured: !!data.is_featured,
      is_breaking: !!data.is_breaking,
      author: data.author || 'संपादक',
      tags: data.tags || '',
      published_at: data.published_at || new Date().toISOString().slice(0, 16),
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(draft));
    window.dispatchEvent(new Event('article_draft_updated'));
  } catch (err) {
    console.warn('Failed to save article draft:', err);
  }
}

export function loadArticleDraft(articleId?: string): ArticleDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = getDraftStorageKey(articleId);
    const raw = localStorage.getItem(key);
    if (!raw) {
      // Backwards compatibility with previous key
      const oldKey = `article_draft_content_${articleId || 'new'}`;
      const oldRaw = localStorage.getItem(oldKey);
      if (oldRaw) {
        const oldParsed = JSON.parse(oldRaw);
        if (oldParsed && (oldParsed.title || oldParsed.content)) {
          return {
            title: oldParsed.title || '',
            excerpt: oldParsed.excerpt || '',
            content: oldParsed.content || '',
            image_url: '',
            category_id: '',
            category_ids: [],
            is_featured: false,
            is_breaking: false,
            author: 'संपादक',
            tags: '',
            published_at: new Date().toISOString().slice(0, 16),
            updatedAt: oldParsed.timestamp || new Date().toISOString(),
          };
        }
      }
      return null;
    }
    const parsed = JSON.parse(raw);
    if (parsed && hasMeaningfulContent(parsed)) {
      return parsed as ArticleDraft;
    }
  } catch (err) {
    console.warn('Failed to load article draft:', err);
  }
  return null;
}

export function clearArticleDraft(articleId?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const key = getDraftStorageKey(articleId);
    localStorage.removeItem(key);
    localStorage.removeItem(`article_draft_content_${articleId || 'new'}`);
    window.dispatchEvent(new Event('article_draft_updated'));
  } catch (err) {
    console.warn('Failed to clear article draft:', err);
  }
}

export function formatDraftTime(iso: string): string {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'आत्ताच (Just now)';
    if (diffMins < 60) return `${diffMins} मिनिटांपूर्वी (${diffMins} min ago)`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} तासांपूर्वी (${diffHours} hr ago)`;
    return d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (_) {
    return '';
  }
}

