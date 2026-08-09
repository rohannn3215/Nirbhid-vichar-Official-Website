import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const SUPABASE_URL = Deno.env.get('VITE_SUPABASE_URL') || 'https://xsbarbrqvqkwxkyqeyuh.supabase.co';
const SUPABASE_ANON_KEY = Deno.env.get('VITE_SUPABASE_ANON_KEY') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzYmFyYnJxdnFrd3hreXFleXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1Njg2MDgsImV4cCI6MjA5OTE0NDYwOH0.oNq-r7WjNk0n4vZ1UBrnPB9ie7P4CWjJYyZNxN0FoeU';
const SITE_NAME = 'निर्भीड विचार';
const BASE_URL = 'https://nirbhidvichar.com';
const DEFAULT_LOGO = `${BASE_URL}/images/logo.png`;

const BOT_UA_REGEX = /facebookexternalhit|whatsapp|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|pinterest|googlebot|bingbot|yandex|baiduspider|duckduckbot|bot|crawler|spider|curl|wget|facebook|vkshare|outbrain|w3c_validator/i;

function escapeHtml(unsafe: string): string {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

serve(async (req: Request) => {
  const url = new URL(req.url);
  const id = url.searchParams.get('id') || url.pathname.split('/').pop();
  const userAgent = req.headers.get('user-agent') || '';

  // If real user (human browser), redirect directly to SPA hash route to prevent infinite loops
  const isBot = BOT_UA_REGEX.test(userAgent);
  if (!isBot && id) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: `/#/article/${id}`,
      },
    });
  }

  let article = null;
  if (id) {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?id=eq.${id}&select=id,title,excerpt,content,image_url`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) article = data[0];
      }
    } catch (e) {
      console.error('Error in og-article edge function:', e);
    }
  }

  const title = article ? `${article.title} | ${SITE_NAME}` : `Latest Marathi News | ${SITE_NAME}`;
  const description = article
    ? article.excerpt || article.content?.replace(/<[^>]*>/g, '').slice(0, 200)
    : 'निर्भीड विचार - महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट.';
  const imageUrl = article?.image_url || DEFAULT_LOGO;
  const canonicalUrl = id ? `${BASE_URL}/article/${id}` : BASE_URL;
  const targetSpaUrl = id ? `/#/article/${id}` : '/#/';

  const html = `<!doctype html>
<html lang="mr" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

    <meta property="og:type" content="${article ? 'article' : 'website'}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />

    <script>
      if (typeof window !== 'undefined') {
        window.location.replace('${targetSpaUrl}');
      }
    </script>
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(title)}" />
  </body>
</html>`;

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
});
