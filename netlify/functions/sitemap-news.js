const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://xsbarbrqvqkwxkyqeyuh.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzYmFyYnJxdnFrd3hreXFleXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1Njg2MDgsImV4cCI6MjA5OTE0NDYwOH0.oNq-r7WjNk0n4vZ1UBrnPB9ie7P4CWjJYyZNxN0FoeU';
const BASE_URL = 'https://nirbhidvichar.com';

function escapeXml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

exports.handler = async function (event, context) {
  try {
    const fortyEightHoursAgo = new Date(Date.now() - (48 * 60 * 60 * 1000)).toISOString();

    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/articles?select=id,title,published_at,created_at&published_at=gte.${fortyEightHoursAgo}&order=published_at.desc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );

    let articles = [];
    if (response.ok) {
      articles = await response.json();
    }

    if (!articles || articles.length === 0) {
      const fallbackResponse = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?select=id,title,published_at,created_at&order=published_at.desc&limit=10`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        }
      );
      if (fallbackResponse.ok) {
        articles = await fallbackResponse.json();
      }
    }

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
    xml += `        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n`;

    articles.forEach(art => {
      const pubDate = new Date(art.published_at || art.created_at).toISOString();
      xml += `  <url>\n`;
      xml += `    <loc>${BASE_URL}/article/${art.id}</loc>\n`;
      xml += `    <news:news>\n`;
      xml += `      <news:publication>\n`;
      xml += `        <news:name>Nirbhid Vichar</news:name>\n`;
      xml += `        <news:language>mr</news:language>\n`;
      xml += `      </news:publication>\n`;
      xml += `      <news:publication_date>${pubDate}</news:publication_date>\n`;
      xml += `      <news:title>${escapeXml(art.title)}</news:title>\n`;
      xml += `    </news:news>\n`;
      xml += `  </url>\n`;
    });

    xml += `</urlset>\n`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=600',
      },
      body: xml,
    };
  } catch (e) {
    console.error('Error generating Google News sitemap:', e);
    return {
      statusCode: 500,
      body: '<?xml version="1.0" encoding="UTF-8"?><error>Internal Server Error</error>',
    };
  }
};
