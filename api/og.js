import fs from 'fs';
import path from 'path';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://xsbarbrqvqkwxkyqeyuh.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzYmFyYnJxdnFrd3hreXFleXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1Njg2MDgsImV4cCI6MjA5OTE0NDYwOH0.oNq-r7WjNk0n4vZ1UBrnPB9ie7P4CWjJYyZNxN0FoeU';
const SITE_NAME = 'निर्भीड विचार';
const BASE_URL = 'https://nirbhidvichar.com';
const DEFAULT_LOGO = `${BASE_URL}/images/logo.png`;

function isSocialBot(userAgent) {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  if (ua.includes('facebookexternalhit')) return true;
  if (ua.includes('twitterbot') || ua.includes('linkedinbot') || ua.includes('telegrambot') || ua.includes('slackbot') || ua.includes('discordbot') || ua.includes('pinterest') || ua.includes('googlebot') || ua.includes('bingbot')) return true;
  if (ua.includes('mozilla') && (ua.includes('applewebkit') || ua.includes('chrome') || ua.includes('safari') || ua.includes('firefox') || ua.includes('edge'))) {
    return false;
  }
  return true;
}

function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default async function handler(req, res) {
  const id = req.query.id || (req.url ? req.url.split('/').pop()?.split('?')[0] : null);
  const userAgent = req.headers['user-agent'] || '';

  // If real user (human browser on Mobile or Desktop), serve index.html directly so React SPA loads cleanly
  const isBot = isSocialBot(userAgent);
  if (!isBot) {
    try {
      const distIndexPath = path.join(process.cwd(), 'dist', 'index.html');
      const rootIndexPath = path.join(process.cwd(), 'index.html');
      const targetPath = fs.existsSync(distIndexPath) ? distIndexPath : fs.existsSync(rootIndexPath) ? rootIndexPath : null;
      if (targetPath) {
        const html = fs.readFileSync(targetPath, 'utf8');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(200).send(html);
      }
    } catch (err) {
      console.error('Error reading index.html in api/og:', err);
    }
    // Fallback: Redirect human browser to SPA hash route to avoid circular rewrite loop
    res.setHeader('Location', id ? `/#/article/${id}` : '/#/');
    return res.status(302).end();
  }

  let article = null;
  if (id) {
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?id=eq.${id}&select=id,title,excerpt,content,image_url,published_at,author`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          article = data[0];
        }
      }
    } catch (e) {
      console.error('Error fetching article for OG tags:', e);
    }
  }

  const title = article ? `${article.title} | ${SITE_NAME}` : `Latest Marathi News | ${SITE_NAME}`;
  const description = article
    ? article.excerpt || stripHtml(article.content).slice(0, 200)
    : 'निर्भीड विचार - महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट. ताज्या बातम्या, राजकारण, क्रीडा, मनोरंजन, खान्देश आणि बरेच काही.';
  
  let imageUrl = DEFAULT_LOGO;
  if (article && article.image_url) {
    imageUrl = article.image_url.startsWith('http')
      ? article.image_url
      : `${BASE_URL}${article.image_url.startsWith('/') ? '' : '/'}${article.image_url}`;
  }
  const canonicalUrl = id ? `${BASE_URL}/article/${id}` : BASE_URL;

  const html = `<!doctype html>
<html lang="mr" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />

    <!-- Open Graph / WhatsApp / Facebook -->
    <meta property="og:type" content="${article ? 'article' : 'website'}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="mr_IN" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@nirbhidvichar" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />

    <!-- Fallback Redirect for non-bot browser JS -->
    <script>
      if (typeof window !== 'undefined') {
        window.location.replace('${id ? `/#/article/${id}` : '/#/'}');
      }
    </script>
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(title)}" />
  </body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=60');
  res.status(200).send(html);
}
