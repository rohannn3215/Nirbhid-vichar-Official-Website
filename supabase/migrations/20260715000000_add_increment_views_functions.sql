/*
# Add Atomic View Increment Functions for Articles, Short News, and Poster News

## Summary
Creates SECURITY DEFINER SQL RPC functions so anonymous and authenticated users
can safely register atomic view count increments without needing full UPDATE privileges on the underlying content tables.

## Functions created:
1. `public.increment_article_views(article_id_param UUID)` -> Increments `articles.views` atomically.
2. `public.increment_short_news_views(news_id_param UUID)` -> Increments `short_news.views` atomically.
3. `public.increment_poster_news_views(poster_id_param UUID)` -> Increments `poster_news.views` atomically.

## Security:
- Functions run as SECURITY DEFINER with `search_path = public`.
- Granted EXECUTE permissions to `anon`, `authenticated`, and `service_role`.
- Prevents clients from arbitrary write modifications or setting view counts to arbitrary numbers.
*/

-- 1. increment_article_views (article_uuid & article_id_param)
CREATE OR REPLACE FUNCTION public.increment_article_views(article_uuid UUID)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  new_count bigint;
BEGIN
  UPDATE articles
  SET views = COALESCE(views, 0) + 1
  WHERE id = article_uuid
  RETURNING views INTO new_count;

  RETURN new_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.increment_article_views(article_id_param UUID)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN public.increment_article_views(article_id_param);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.increment_article_views(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_article_views(UUID) TO anon, authenticated, service_role;


-- 2. increment_short_news_views (sn_uuid & news_id_param)
CREATE OR REPLACE FUNCTION public.increment_short_news_views(sn_uuid UUID)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  new_count bigint;
BEGIN
  UPDATE short_news
  SET views = COALESCE(views, 0) + 1
  WHERE id = sn_uuid
  RETURNING views INTO new_count;

  RETURN new_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.increment_short_news_views(news_id_param UUID)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN public.increment_short_news_views(news_id_param);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.increment_short_news_views(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_short_news_views(UUID) TO anon, authenticated, service_role;


-- 3. increment_poster_news_views (pn_uuid & poster_id_param)
CREATE OR REPLACE FUNCTION public.increment_poster_news_views(pn_uuid UUID)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  new_count bigint;
BEGIN
  UPDATE poster_news
  SET views = COALESCE(views, 0) + 1
  WHERE id = pn_uuid
  RETURNING views INTO new_count;

  RETURN new_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.increment_poster_news_views(poster_id_param UUID)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN public.increment_poster_news_views(poster_id_param);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.increment_poster_news_views(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_poster_news_views(UUID) TO anon, authenticated, service_role;
