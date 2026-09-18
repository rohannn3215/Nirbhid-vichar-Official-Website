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

/**
 * Safely registers an atomic view for a main news article.
 * - Filters out bots & social preview crawlers
 * - Increments view count on every user visit & page reload
 * - Invokes atomic Supabase RPC increment function
 */
export async function registerArticleView(articleId: string): Promise<number | null> {
  if (!articleId) return null;
  if (isBotUserAgent()) return null;

  try {
    const { data, error } = await supabase.rpc('increment_article_views', {
      article_id_param: articleId,
    });

    if (error) {
      console.error('Supabase RPC increment_article_views error:', error.message, error);
      
      // Fallback: direct table update (requires RLS permission)
      const { data: current } = await supabase
        .from('articles')
        .select('views')
        .eq('id', articleId)
        .maybeSingle();

      const newViews = ((current?.views || 0) + 1);
      const { error: updateError } = await supabase
        .from('articles')
        .update({ views: newViews })
        .eq('id', articleId);

      if (updateError) {
        console.error('Fallback article view update failed due to Supabase RLS policy:', updateError.message);
        return current?.views ?? null;
      }

      return newViews;
    }

    return typeof data === 'number' ? data : (data !== null && data !== undefined ? Number(data) : null);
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

  try {
    const { data, error } = await supabase.rpc('increment_short_news_views', {
      news_id_param: shortNewsId,
    });

    if (error) {
      console.error('Supabase RPC increment_short_news_views error:', error.message, error);
      const { data: current } = await supabase
        .from('short_news')
        .select('views')
        .eq('id', shortNewsId)
        .maybeSingle();

      const newViews = ((current?.views || 0) + 1);
      const { error: updateError } = await supabase
        .from('short_news')
        .update({ views: newViews })
        .eq('id', shortNewsId);

      if (updateError) {
        console.error('Fallback short news view update failed:', updateError.message);
        return current?.views ?? null;
      }

      return newViews;
    }

    return typeof data === 'number' ? data : (data !== null && data !== undefined ? Number(data) : null);
  } catch (err) {
    console.error('Failed to register short news view:', err);
    return null;
  }
}

/**
 * Safely registers an atomic view for Poster News items.
 */
export async function registerPosterNewsView(posterId: string): Promise<number | null> {
  if (!posterId) return null;
  if (isBotUserAgent()) return null;

  try {
    const { data, error } = await supabase.rpc('increment_poster_news_views', {
      poster_id_param: posterId,
    });

    if (error) {
      console.error('Supabase RPC increment_poster_news_views error:', error.message, error);
      const { data: current } = await supabase
        .from('poster_news')
        .select('views')
        .eq('id', posterId)
        .maybeSingle();

      const newViews = ((current?.views || 0) + 1);
      const { error: updateError } = await supabase
        .from('poster_news')
        .update({ views: newViews })
        .eq('id', posterId);

      if (updateError) {
        console.error('Fallback poster news view update failed:', updateError.message);
        return current?.views ?? null;
      }

      return newViews;
    }

    return typeof data === 'number' ? data : (data !== null && data !== undefined ? Number(data) : null);
  } catch (err) {
    console.error('Failed to register poster news view:', err);
    return null;
  }
}


