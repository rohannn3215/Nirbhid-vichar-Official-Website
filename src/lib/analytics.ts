import { supabase } from './supabase';

const BOT_PATTERNS = [
  /bot/i, /crawler/i, /spider/i, /slurp/i,
  /whatsapp/i, /facebookexternalhit/i, /twitterbot/i,
  /telegrambot/i, /linkedinbot/i, /discordbot/i,
  /googlebot/i, /bingbot/i, /yandexbot/i, /duckduckbot/i,
  /embedly/i, /quora link preview/i, /showyouhave/i, /outbrain/i,
  /pinterest/i, /slackbot/i, /vkshare/i, /w3c_validator/i
];

export function isBotUserAgent(): boolean {
  if (typeof window === 'undefined' || !navigator.userAgent) return false;
  const ua = navigator.userAgent;
  return BOT_PATTERNS.some(pattern => pattern.test(ua));
}

const recordedArticleViews = new Set<string>();
const recordedShortViews = new Set<string>();
const recordedPosterViews = new Set<string>();

/**
 * Safely registers an atomic view for a main news article.
 * - Filters out bots & social preview crawlers
 * - Prevents duplicate counts within the same browser session or React re-renders
 * - Invokes atomic Supabase RPC increment function
 */
export async function registerArticleView(articleId: string): Promise<number | null> {
  if (!articleId) return null;
  if (isBotUserAgent()) return null;

  const sessionKey = `nv_viewed_art_${articleId}`;
  try {
    if (sessionStorage.getItem(sessionKey) || recordedArticleViews.has(articleId)) {
      return null;
    }
  } catch {
    if (recordedArticleViews.has(articleId)) return null;
  }

  // Deduplicate in memory and sessionStorage
  recordedArticleViews.add(articleId);
  try {
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Ignore storage issues
  }

  try {
    const { data, error } = await supabase.rpc('increment_article_views', {
      article_id_param: articleId,
    });

    if (error) {
      // Fallback in case RPC is not yet applied to database
      const { data: current } = await supabase
        .from('articles')
        .select('views')
        .eq('id', articleId)
        .maybeSingle();

      const newViews = ((current?.views || 0) + 1);
      await supabase
        .from('articles')
        .update({ views: newViews })
        .eq('id', articleId);

      return newViews;
    }

    return data;
  } catch (err) {
    console.error('Failed to register article view:', err);
    return null;
  }
}

/**
 * Safely registers an atomic view for Short News items.
 */
export async function registerShortNewsView(shortNewsId: string): Promise<number | null> {
  if (!shortNewsId) return null;
  if (isBotUserAgent()) return null;

  const sessionKey = `nv_viewed_sn_${shortNewsId}`;
  try {
    if (sessionStorage.getItem(sessionKey) || recordedShortViews.has(shortNewsId)) {
      return null;
    }
  } catch {
    if (recordedShortViews.has(shortNewsId)) return null;
  }

  recordedShortViews.add(shortNewsId);
  try {
    sessionStorage.setItem(sessionKey, '1');
  } catch {}

  try {
    const { data, error } = await supabase.rpc('increment_short_news_views', {
      news_id_param: shortNewsId,
    });

    if (error) {
      const { data: current } = await supabase
        .from('short_news')
        .select('views')
        .eq('id', shortNewsId)
        .maybeSingle();

      const newViews = ((current?.views || 0) + 1);
      await supabase
        .from('short_news')
        .update({ views: newViews })
        .eq('id', shortNewsId);

      return newViews;
    }

    return data;
  } catch {
    return null;
  }
}

/**
 * Safely registers an atomic view for Poster News items.
 */
export async function registerPosterNewsView(posterId: string): Promise<number | null> {
  if (!posterId) return null;
  if (isBotUserAgent()) return null;

  const sessionKey = `nv_viewed_poster_${posterId}`;
  try {
    if (sessionStorage.getItem(sessionKey) || recordedPosterViews.has(posterId)) {
      return null;
    }
  } catch {
    if (recordedPosterViews.has(posterId)) return null;
  }

  recordedPosterViews.add(posterId);
  try {
    sessionStorage.setItem(sessionKey, '1');
  } catch {}

  try {
    const { data, error } = await supabase.rpc('increment_poster_news_views', {
      poster_id_param: posterId,
    });

    if (error) {
      const { data: current } = await supabase
        .from('poster_news')
        .select('views')
        .eq('id', posterId)
        .maybeSingle();

      const newViews = ((current?.views || 0) + 1);
      await supabase
        .from('poster_news')
        .update({ views: newViews })
        .eq('id', posterId);

      return newViews;
    }

    return data;
  } catch {
    return null;
  }
}
