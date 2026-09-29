import { supabase } from './supabase';

const BOT_PATTERNS = [
  /googlebot/i, /bingbot/i, /yandexbot/i, /duckduckbot/i, /baiduspider/i,
  /headlesschrome/i, /lighthouse/i, /screaming frog/i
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
    // Try primary parameter name matching database function signature (article_uuid)
    let res = await supabase.rpc('increment_article_views', {
      article_uuid: articleId,
    });

    // If 404/parameter mismatch, try fallback parameter name (article_id_param)
    if (res.error && res.error.code === 'PGRST202') {
      res = await supabase.rpc('increment_article_views', {
        article_id_param: articleId,
      });
    }

    if (res.error) {
      console.error('Supabase RPC increment_article_views error:', res.error.message, res.error);
      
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

    return typeof res.data === 'number' ? res.data : (res.data !== null && res.data !== undefined ? Number(res.data) : null);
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
    let res = await supabase.rpc('increment_short_news_views', {
      sn_uuid: shortNewsId,
    });

    if (res.error && res.error.code === 'PGRST202') {
      res = await supabase.rpc('increment_short_news_views', {
        news_id_param: shortNewsId,
      });
    }

    if (res.error) {
      console.error('Supabase RPC increment_short_news_views error:', res.error.message, res.error);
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

    return typeof res.data === 'number' ? res.data : (res.data !== null && res.data !== undefined ? Number(res.data) : null);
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
    let res = await supabase.rpc('increment_poster_news_views', {
      pn_uuid: posterId,
    });

    if (res.error && res.error.code === 'PGRST202') {
      res = await supabase.rpc('increment_poster_news_views', {
        poster_id_param: posterId,
      });
    }

    if (res.error) {
      console.error('Supabase RPC increment_poster_news_views error:', res.error.message, res.error);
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

    return typeof res.data === 'number' ? res.data : (res.data !== null && res.data !== undefined ? Number(res.data) : null);
  } catch (err) {
    console.error('Failed to register poster news view:', err);
    return null;
  }
}


