import { useEffect, useState } from 'react';
import { TrendingUp, FileText, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { NewsCard } from '../components/NewsCard';
import { AdSlot } from '../components/AdSlot';
import { navigate } from '../lib/router';
import type { ArticleWithCategory } from '../types/database';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

export function Home() {
  useDocumentMetadata(
    'मराठी बातम्या | Maharashtra News',
    'निर्भीड विचार - महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट. ताज्या बातम्या, राजकारण, क्रीडा, मनोरंजन, खान्देश आणि बरेच काही.',
    '#/'
  );

  const [featured, setFeatured] = useState<ArticleWithCategory | null>(null);
  const [latest, setLatest] = useState<ArticleWithCategory[]>([]);
  const [trending, setTrending] = useState<ArticleWithCategory[]>([]);
  const [crime, setCrime] = useState<ArticleWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      const [featuredRes, latestRes, trendingRes, crimeRes] = await Promise.all([
        supabase
          .from('articles')
          .select('*, categories(*)')
          .eq('is_featured', true)
          .order('published_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('articles')
          .select('*, categories(*)')
          .order('published_at', { ascending: false })
          .limit(12),
        supabase
          .from('articles')
          .select('*, categories(*)')
          .order('views', { ascending: false })
          .limit(5),
        supabase
          .from('articles')
          .select('*, categories(*)')
          .eq('categories.slug', 'gunhegari')
          .order('published_at', { ascending: false })
          .limit(4),
      ]);

      if (featuredRes.data) setFeatured(featuredRes.data as ArticleWithCategory);
      if (latestRes.data) setLatest(latestRes.data as ArticleWithCategory[]);
      if (trendingRes.data) setTrending(trendingRes.data as ArticleWithCategory[]);
      if (crimeRes.data) setCrime(crimeRes.data as ArticleWithCategory[]);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-lg h-96"></div>
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse rounded-lg h-28"></div>)}
          </div>
        </div>
      </div>
    );
  }

  const mainArticles = featured ? latest.filter(a => a.id !== featured.id) : latest;

  return (
    <div>
      {/* Hero section */}
      {(featured || latest[0]) && (
        <div className="bg-white dark:bg-black border-b border-gray-200 dark:border-transparent">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2" style={{ minHeight: 'auto' }}>
              {/* Featured */}
              <div className="relative min-h-[300px] lg:min-h-[460px]">
                <NewsCard article={(featured || latest[0])!} variant="featured" />
              </div>

              {/* Side panel */}
              <div className="flex flex-col divide-y divide-gray-100 dark:divide-gray-800">
                {mainArticles.slice(0, 4).map((article) => (
                  <div
                    key={article.id}
                    className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 cursor-pointer group hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                    onClick={() => navigate(`#/article/${article.id}`)}
                  >
                    <img
                      loading="lazy"
                      src={article.image_url || 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=200'}
                      alt={article.title}
                      className="w-20 h-16 sm:w-24 sm:h-20 object-cover rounded flex-shrink-0"
                    />
                    <div className="min-w-0">
                      {article.categories && (
                        <span className="text-brand-red text-xs font-bold uppercase">{article.categories.name}</span>
                      )}
                      <h3 className="text-gray-900 dark:text-white text-sm font-bold line-clamp-2 mt-1 group-hover:text-brand-red transition-colors leading-snug">
                        {article.title}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Latest news grid */}
            <section>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-1 h-6 bg-brand-red rounded-full"></span>
                  ताज्या बातम्या
                </h2>
                <button
                  onClick={() => navigate('#/category/mukhy-batamya')}
                  className="text-sm text-brand-red font-semibold hover:underline"
                >
                  सर्व पहा →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {mainArticles.slice(0, 6).map((article) => (
                  <NewsCard key={article.id} article={article} variant="vertical" />
                ))}
              </div>
            </section>

            {/* In-feed advertisement — between sections */}
            <AdSlot format="leaderboard" />

            {/* More news */}
            {mainArticles.length > 6 && (
              <section>
                <div className="flex items-center mb-5">
                  <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                    <span className="w-1 h-6 bg-black dark:bg-white rounded-full"></span>
                    इतर बातम्या
                  </h2>
                </div>
                <div className="rounded-2xl overflow-hidden bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10 divide-y divide-gray-100/50 dark:divide-white/5">
                  {mainArticles.slice(6).map((article) => (
                    <NewsCard key={article.id} article={article} variant="horizontal" />
                  ))}
                </div>
              </section>
            )}

            {/* Crime section */}
            {crime.length > 0 && (
              <section className="animate-fade-up">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                    <span className="w-1 h-6 bg-brand-red rounded-full"></span>
                    गुन्हेगारी बातम्या
                  </h2>
                  <button onClick={() => navigate('#/category/gunhegari')}
                    className="text-brand-red text-sm font-bold hover:underline flex items-center gap-1">
                    सर्व पहा <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {crime.map((article) => (
                    <NewsCard key={article.id} article={article} variant="vertical" />
                  ))}
                </div>
              </section>
            )}

            {/* In-feed advertisement — after crime section */}
            {crime.length > 0 && <AdSlot format="leaderboard" />}

            {/* Empty state */}
            {latest.length === 0 && (
              <div className="text-center py-16 rounded-2xl bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
                <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-500 dark:text-gray-400">अजून कोणत्याही बातम्या नाहीत</h3>
                <p className="text-gray-400 mt-2">Admin Panel मधून बातम्या जोडा</p>
                <button
                  onClick={() => navigate('#/admin')}
                  className="mt-4 px-6 py-2 bg-brand-red text-white rounded-lg font-semibold hover:bg-brand-red-dark transition-colors"
                >
                  Admin Panel उघडा
                </button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Trending */}
            <div className="rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
              <h3 className="font-black text-gray-900 dark:text-white flex items-center gap-2 mb-4 text-base">
                <TrendingUp className="w-5 h-5 text-brand-red" />
                ट्रेंडिंग
              </h3>
              <div className="space-y-1">
                {trending.map((article, i) => (
                  <div
                    key={article.id}
                    className="flex items-start gap-3 py-3 border-b border-gray-50 dark:border-gray-800 last:border-0 cursor-pointer group"
                    onClick={() => navigate(`#/article/${article.id}`)}
                  >
                    <span className="text-3xl font-black text-gray-200 dark:text-gray-700 group-hover:text-brand-red transition-colors leading-none">
                      {panelStart(i + 1)}
                    </span>
                    <div>
                      <h4 className="text-gray-900 dark:text-white font-semibold text-sm line-clamp-2 group-hover:text-brand-red transition-colors leading-snug">
                        {article.title}
                      </h4>
                      <span className="text-xs text-gray-400">{article.views} वाचन</span>
                    </div>
                  </div>
                ))}
                {trending.length === 0 && (
                  <p className="text-gray-400 text-sm py-2">अजून कोणत्याही ट्रेंडिंग बातम्या नाहीत</p>
                )}
              </div>
            </div>

            {/* E-Paper CTA */}
            <div
              className="rounded-2xl p-5 text-white cursor-pointer group hover:shadow-xl hover:shadow-black/40 transition-all
                bg-black border border-white/10"
              onClick={() => navigate('#/epaper')}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-black/30 backdrop-blur-md flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-black text-base">साप्ताहिक ई-पेपर</h4>
                  <p className="text-white/70 text-xs">PDF डाउनलोड करा</p>
                </div>
              </div>
              <p className="text-white/80 text-sm mb-3">निर्भीड विचारचे साप्ताहिक ई-पेपर आता डिजिटल स्वरूपात उपलब्ध</p>
              <span className="text-white text-sm font-bold group-hover:underline">पहा →</span>
            </div>

            {/* Sidebar advertisement (desktop-only) */}
            <AdSlot format="sidebar" desktopOnly />
          </aside>
        </div>
      </div>
    </div>
  );
}

function panelStart(n: number) {
  return String(n).padStart(2, '0');
}
