import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://xsbarbrqvqkwxkyqeyuh.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzYmFyYnJxdnFrd3hreXFleXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1Njg2MDgsImV4cCI6MjA5OTE0NDYwOH0.oNq-r7WjNk0n4vZ1UBrnPB9ie7P4CWjJYyZNxN0FoeU';

const tables = [
  'articles',
  'categories',
  'news_pdfs',
  'short_news',
  'poster_news',
  'breaking_news',
  'featured_partners'
];

async function exportAll() {
  const backupDir = path.join(rootDir, 'database_backup');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  console.log('📦 Exporting all database tables from Supabase...');
  console.log(`🌐 Supabase URL: ${SUPABASE_URL}`);
  console.log('--------------------------------------------------');

  const summary = {};

  for (const table of tables) {
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&order=created_at.desc`, {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        summary[table] = data.length;
        const filePath = path.join(backupDir, `${table}.json`);
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        console.log(`✅ ${table}: ${data.length} records saved to database_backup/${table}.json`);
      } else {
        console.warn(`⚠️ Could not fetch ${table}: ${response.statusText}`);
      }
    } catch (err) {
      console.error(`❌ Error exporting ${table}:`, err.message);
    }
  }

  const summaryPath = path.join(backupDir, 'export_summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify({ exported_at: new Date().toISOString(), records: summary }, null, 2), 'utf8');
  console.log('--------------------------------------------------');
  console.log('🎉 Database export complete! Files stored in /database_backup directory.');
}

exportAll();
