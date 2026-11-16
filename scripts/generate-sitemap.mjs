import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://xsbarbrqvqkwxkyqeyuh.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzYmFyYnJxdnFrd3hreXFleXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1Njg2MDgsImV4cCI6MjA5OTE0NDYwOH0.oNq-r7WjNk0n4vZ1UBrnPB9ie7P4CWjJYyZNxN0FoeU';
const BASE_URL = 'https://nirbhidvichar.com';

async function fetchSupabaseTable(table, queryParams = '') {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${queryParams}`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
    });
    if (!response.ok) {
      console.warn(`[Sitemap Generator] Failed to fetch ${table}: ${response.statusText}`);
      return [];
    }
    return await response.json();
  } catch (err) {
    console.warn(`[Sitemap Generator] Error fetching ${table}:`, err.message);
    return [];
  }
}

function escapeXml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDateISO(dateStr) {
  if (!dateStr) return new Date().toISOString();
  try {
    return new Date(dateStr).toISOString();
  } catch {
    return new Date().toISOString();
  }
}

function formatDateRFC822(dateStr) {
  if (!dateStr) return new Date().toUTCString();
  try {
    return new Date(dateStr).toUTCString();
  } catch {
    return new Date().toUTCString();
  }
}

async function generate() {
  console.log('🚀 Generating SEO Sitemaps & RSS Feed for NirbhidVichar.com...');

  // Fetch data
  const articles = await fetchSupabaseTable('articles', 'select=id,title,excerpt,content,image_url,published_at,created_at,updated_at&order=published_at.desc');
  const rawCategories = await fetchSupabaseTable('categories', 'select=id,name,slug&order=display_order.asc');
  const categories = rawCategories.filter(c => c.slug !== 'vyavsay' && c.name !== 'व्यवसाय');
  if (!categories.some(c => c.slug === 'education')) {
    categories.push({ id: 'education', name: 'Education', slug: 'education' });
  }
  if (!categories.some(c => c.slug === 'sports')) {
    categories.push({ id: 'sports', name: 'Sports', slug: 'sports' });
  }

  const now = new Date();
  const fortyEightHoursAgo = new Date(now.getTime() - (48 * 60 * 60 * 1000));

  // --- 1. MAIN SITEMAP INDEX / URLSET (sitemap.xml) ---
  let mainSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  mainSitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // Static Pages
  const staticPages = [
    { path: '', priority: '1.0', changefreq: 'daily' },
    { path: '#/epaper', priority: '0.8', changefreq: 'weekly' },
    { path: '#/short-news', priority: '0.8', changefreq: 'daily' },
    { path: '#/poster-news', priority: '0.8', changefreq: 'daily' },
    { path: '#/partners', priority: '0.7', changefreq: 'weekly' },
    { path: '#/about-us', priority: '0.5', changefreq: 'monthly' },
    { path: '#/contact-us', priority: '0.5', changefreq: 'monthly' },
    { path: '#/privacy-policy', priority: '0.3', changefreq: 'yearly' },
    { path: '#/terms-conditions', priority: '0.3', changefreq: 'yearly' },
    { path: '#/disclaimer', priority: '0.3', changefreq: 'yearly' },
    { path: '#/cookie-policy', priority: '0.3', changefreq: 'yearly' },
  ];

  staticPages.forEach(page => {
    mainSitemapXml += `  <url>\n`;
    mainSitemapXml += `    <loc>${BASE_URL}/${page.path}</loc>\n`;
    mainSitemapXml += `    <lastmod>${now.toISOString().split('T')[0]}</lastmod>\n`;
    mainSitemapXml += `    <changefreq>${page.changefreq}</changefreq>\n`;
    mainSitemapXml += `    <priority>${page.priority}</priority>\n`;
    mainSitemapXml += `  </url>\n`;
  });

  // Category Pages
  categories.forEach(cat => {
    mainSitemapXml += `  <url>\n`;
    mainSitemapXml += `    <loc>${BASE_URL}/category/${cat.slug}</loc>\n`;
    mainSitemapXml += `    <lastmod>${now.toISOString().split('T')[0]}</lastmod>\n`;
    mainSitemapXml += `    <changefreq>daily</changefreq>\n`;
    mainSitemapXml += `    <priority>0.8</priority>\n`;
    mainSitemapXml += `  </url>\n`;
  });

  // Article Pages
  articles.forEach(art => {
    const lastMod = formatDateISO(art.updated_at || art.published_at || art.created_at).split('T')[0];
    mainSitemapXml += `  <url>\n`;
    mainSitemapXml += `    <loc>${BASE_URL}/article/${art.id}</loc>\n`;
    mainSitemapXml += `    <lastmod>${lastMod}</lastmod>\n`;
    mainSitemapXml += `    <changefreq>weekly</changefreq>\n`;
    mainSitemapXml += `    <priority>0.9</priority>\n`;
    mainSitemapXml += `  </url>\n`;
  });

  mainSitemapXml += `</urlset>\n`;

  // --- 2. GOOGLE NEWS SITEMAP (sitemap-news.xml) ---
  const recentNewsArticles = articles.filter(art => {
    const pubDate = new Date(art.published_at || art.created_at);
    return pubDate >= fortyEightHoursAgo;
  });

  let newsSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  newsSitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
  newsSitemapXml += `        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n`;

  (recentNewsArticles.length > 0 ? recentNewsArticles : articles.slice(0, 10)).forEach(art => {
    const pubDateISO = formatDateISO(art.published_at || art.created_at);
    newsSitemapXml += `  <url>\n`;
    newsSitemapXml += `    <loc>${BASE_URL}/article/${art.id}</loc>\n`;
    newsSitemapXml += `    <news:news>\n`;
    newsSitemapXml += `      <news:publication>\n`;
    newsSitemapXml += `        <news:name>Nirbhid Vichar</news:name>\n`;
    newsSitemapXml += `        <news:language>mr</news:language>\n`;
    newsSitemapXml += `      </news:publication>\n`;
    newsSitemapXml += `      <news:publication_date>${pubDateISO}</news:publication_date>\n`;
    newsSitemapXml += `      <news:title>${escapeXml(art.title)}</news:title>\n`;
    newsSitemapXml += `    </news:news>\n`;
    newsSitemapXml += `  </url>\n`;
  });

  newsSitemapXml += `</urlset>\n`;

  // --- 3. IMAGE SITEMAP (sitemap-images.xml) ---
  let imageSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  imageSitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
  imageSitemapXml += `        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;

  articles.filter(a => a.image_url).forEach(art => {
    imageSitemapXml += `  <url>\n`;
    imageSitemapXml += `    <loc>${BASE_URL}/article/${art.id}</loc>\n`;
    imageSitemapXml += `    <image:image>\n`;
    imageSitemapXml += `      <image:loc>${escapeXml(art.image_url)}</image:loc>\n`;
    imageSitemapXml += `      <image:title>${escapeXml(art.title)}</image:title>\n`;
    imageSitemapXml += `    </image:image>\n`;
    imageSitemapXml += `  </url>\n`;
  });

  imageSitemapXml += `</urlset>\n`;

  // --- 4. RSS 2.0 FEED (rss.xml) ---
  let rssXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  rssXml += `<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">\n`;
  rssXml += `  <channel>\n`;
  rssXml += `    <title>निर्भीड विचार - ताज्या मराठी बातम्या</title>\n`;
  rssXml += `    <link>${BASE_URL}</link>\n`;
  rssXml += `    <description>महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट. ताज्या बातम्या, राजकारण, क्रीडा, मनोरंजन आणि बरेच काही.</description>\n`;
  rssXml += `    <language>mr-IN</language>\n`;
  rssXml += `    <copyright>Copyright ${new Date().getFullYear()} निर्भीड विचार</copyright>\n`;
  rssXml += `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n`;

  articles.slice(0, 30).forEach(art => {
    const pubDateRFC = formatDateRFC822(art.published_at || art.created_at);
    const cleanSnippet = art.excerpt || (art.content ? art.content.replace(/<[^>]*>/g, '').slice(0, 250) + '...' : art.title);
    
    rssXml += `    <item>\n`;
    rssXml += `      <title>${escapeXml(art.title)}</title>\n`;
    rssXml += `      <link>${BASE_URL}/article/${art.id}</link>\n`;
    rssXml += `      <guid isPermaLink="true">${BASE_URL}/article/${art.id}</guid>\n`;
    rssXml += `      <pubDate>${pubDateRFC}</pubDate>\n`;
    rssXml += `      <description>${escapeXml(cleanSnippet)}</description>\n`;
    if (art.image_url) {
      rssXml += `      <media:content url="${escapeXml(art.image_url)}" medium="image" />\n`;
    }
    rssXml += `    </item>\n`;
  });

  rssXml += `  </channel>\n`;
  rssXml += `</rss>\n`;

  // Write files into public directory
  const publicDir = path.join(rootDir, 'public');
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), mainSitemapXml, 'utf8');
  fs.writeFileSync(path.join(publicDir, 'sitemap-news.xml'), newsSitemapXml, 'utf8');
  fs.writeFileSync(path.join(publicDir, 'sitemap-images.xml'), imageSitemapXml, 'utf8');
  fs.writeFileSync(path.join(publicDir, 'rss.xml'), rssXml, 'utf8');

  console.log('✅ Sitemaps and RSS Feed successfully generated in public directory!');
  console.log(`   - public/sitemap.xml (${articles.length + categories.length + staticPages.length} URLs)`);
  console.log(`   - public/sitemap-news.xml (${recentNewsArticles.length} recent news URLs)`);
  console.log(`   - public/sitemap-images.xml (${articles.filter(a => a.image_url).length} image URLs)`);
  console.log(`   - public/rss.xml (${Math.min(30, articles.length)} RSS items)`);
}

generate().catch(err => {
  console.error('❌ Sitemap generation error:', err);
});
