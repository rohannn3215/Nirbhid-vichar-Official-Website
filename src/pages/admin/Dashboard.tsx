import { useEffect, useState } from 'react';
import { FileText, Eye, TrendingUp, BarChart3, Users, MousePointerClick, Award, Globe } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { navigate } from '../../lib/router';
import type { ArticleWithCategory } from '../../types/database';
import { WhatsAppIcon, shareArticleToWhatsApp } from '../../lib/whatsapp';

function PdfIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

interface Stats {
  articles: number;
  pdfs: number;
  categories: number;
  totalViews: number;
}

interface CategoryStat {
  name: string;
  count: number;
  views: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<Stats>({ articles: 0, pdfs: 0, categories: 0, totalViews: 0 });
  const [recent, setRecent] = useState<ArticleWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [topArticles, setTopArticles] = useState<ArticleWithCategory[]>([]);

  useEffect(() => {
    const load = async () => {
      const [artRes, pdfRes, catRes, recentRes, allArtRes] = await Promise.all([
        supabase.from('articles').select('id, views', { count: 'exact' }),
        supabase.from('news_pdfs').select('id', { count: 'exact' }).eq('is_active', true),
        supabase.from('categories').select('id', { count: 'exact' }),
        supabase.from('articles').select('*, categories(*)').order('created_at', { ascending: false }).limit(5),
        supabase.from('articles').select('*, categories(*)').order('views', { ascending: false }).limit(10),
      ]);

      const totalViews = (artRes.data || []).reduce((sum, a) => sum + (a.views || 0), 0);
      setStats({
        articles: artRes.count || 0,
        pdfs: pdfRes.count || 0,
        categories: catRes.count || 0,
        totalViews,
      });
      if (recentRes.data) setRecent(recentRes.data as ArticleWithCategory[]);
      if (allArtRes.data) {
        setTopArticles(allArtRes.data as ArticleWithCategory[]);
        // Compute category stats
        const catMap = new Map<string, CategoryStat>();
        (allArtRes.data as ArticleWithCategory[]).forEach(a => {
          const name = a.categories?.name || 'Other';
          const existing = catMap.get(name) || { name, count: 0, views: 0 };
          existing.count += 1;
          existing.views += a.views || 0;
          catMap.set(name, existing);
        });
        setCategoryStats(Array.from(catMap.values()).sort((a, b) => b.views - a.views));
      }
      setLoading(false);
    };
    load();
  }, []);

  const maxCategoryViews = Math.max(...categoryStats.map(c => c.views), 1);
  const maxArticleViews = Math.max(...topArticles.map(a => a.views), 1);

  // Generate a simple 7-day trend from recent article views
  const trendData = recent.map((a, i) => ({
    label: `#${i + 1}`,
    views: a.views || 0,
  }));
  const maxTrend = Math.max(...trendData.map(t => t.views), 1);

  const statCards = [
    { label: 'Total Articles', value: stats.articles, icon: FileText, color: '#e8192c', action: () => navigate('#/admin/articles') },
    { label: 'Categories', value: stats.categories, icon: BarChart3, color: '#dc2626', action: () => navigate('#/admin/categories') },
    { label: 'E-Paper PDF', value: stats.pdfs, icon: PdfIcon, color: '#059669', action: () => navigate('#/admin/pdfs') },
    { label: 'Total Views', value: stats.totalViews, icon: Eye, color: '#7c3aed', action: () => {} },
  ];

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <button
            key={card.label}
            onClick={card.action}
            className="group relative overflow-hidden rounded-2xl p-3 sm:p-5 text-left
              bg-white/60 dark:bg-white/5 backdrop-blur-xl
              border border-white/40 dark:border-white/10
              hover:border-brand-red/30 dark:hover:border-brand-red/40
              hover:shadow-xl hover:shadow-brand-red/10
              hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center backdrop-blur-md"
                style={{ backgroundColor: `${card.color}20` }}>
                <card.icon className="w-6 h-6" style={{ color: card.color }} />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
                {loading ? '—' : card.value.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">{card.label}</p>
            {/* Decorative gradient line */}
            <div className="absolute bottom-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: `linear-gradient(to right, ${card.color}, transparent)` }} />
          </button>
        ))}
      </div>

      {/* Analytics section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views trend bar chart */}
        <div className="rounded-2xl p-6
          bg-white/60 dark:bg-white/5 backdrop-blur-xl
          border border-white/40 dark:border-white/10"
        >
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-5 h-5 text-brand-red" />
            <h3 className="font-black text-gray-900 dark:text-white text-base">Recent Articles View Trend</h3>
          </div>
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-brand-red/30 border-t-brand-red rounded-full animate-spin"></div>
            </div>
          ) : trendData.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-12">No data available</p>
          ) : (
            <div className="flex items-end gap-2 h-48">
              {trendData.map((t, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full flex-1 flex items-end relative">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-brand-red to-brand-red-light transition-all duration-500 group-hover:from-black group-hover:to-gray-700"
                      style={{ height: `${(t.views / maxTrend) * 100}%`, minHeight: '4px' }}
                    >
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-700 dark:text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {t.views}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 font-medium">{t.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        <div className="rounded-2xl p-6
          bg-white/60 dark:bg-white/5 backdrop-blur-xl
          border border-white/40 dark:border-white/10"
        >
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-brand-red" />
            <h3 className="font-black text-gray-900 dark:text-white text-base">Category Views</h3>
          </div>
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-brand-red/30 border-t-brand-red rounded-full animate-spin"></div>
            </div>
          ) : categoryStats.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-12">No data available</p>
          ) : (
            <div className="space-y-3">
              {categoryStats.map((cat, i) => (
                <div key={cat.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{cat.name}</span>
                    <span className="text-xs text-gray-400">{cat.views.toLocaleString('en-IN')} views · {cat.count} articles</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${(cat.views / maxCategoryViews) * 100}%`,
                        background: `linear-gradient(to right, ${['#e8192c', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d'][i % 5]})`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Country views pie chart */}
      <CountryPieChart />

      {/* Top articles + recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top articles by views */}
        <div className="rounded-2xl p-6
          bg-white/60 dark:bg-white/5 backdrop-blur-xl
          border border-white/40 dark:border-white/10"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-red" />
              <h3 className="font-black text-gray-900 dark:text-white text-base">Top Articles (by Views)</h3>
            </div>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3,4,5].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse h-12 rounded-xl"></div>)}
            </div>
          ) : topArticles.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No articles available</p>
          ) : (
            <div className="space-y-2">
              {topArticles.slice(0, 5).map((article, i) => (
                <div
                  key={article.id}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer group transition-colors"
                >
                  <span className="text-2xl font-black text-gray-200 dark:text-gray-700 group-hover:text-brand-red transition-colors w-8 text-center" onClick={() => navigate(`#/admin/articles/${article.id}/edit`)}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0" onClick={() => navigate(`#/admin/articles/${article.id}/edit`)}>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-1 group-hover:text-brand-red transition-colors">
                      {article.title}
                    </p>
                    <span className="text-xs text-gray-400">{article.categories?.name || 'Other'}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mr-1">
                    <Eye className="w-3.5 h-3.5" />
                    {article.views.toLocaleString('en-IN')}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      shareArticleToWhatsApp(article);
                    }}
                    className="p-2 rounded-lg bg-green-50 dark:bg-green-900/20 text-[#25D366] hover:bg-[#25D366] hover:text-white transition-all cursor-pointer flex-shrink-0"
                    title="WhatsApp वर शेअर करा"
                  >
                    <WhatsAppIcon className="w-4 h-4 fill-current" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent articles */}
        <div className="rounded-2xl p-6
          bg-white/60 dark:bg-white/5 backdrop-blur-xl
          border border-white/40 dark:border-white/10"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-gray-900 dark:text-white text-base">Recent Articles</h3>
            <button onClick={() => navigate('#/admin/articles')} className="text-brand-red text-sm font-semibold hover:underline">
              View All
            </button>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse h-12 rounded-xl"></div>)}
            </div>
          ) : recent.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No articles available</p>
          ) : (
            <div className="space-y-2">
              {recent.map(article => (
                <div
                  key={article.id}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer group transition-colors"
                >
                  <div className="flex-1 min-w-0" onClick={() => navigate(`#/admin/articles/${article.id}/edit`)}>
                    <p className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-1 group-hover:text-brand-red transition-colors">
                      {article.title}
                    </p>
                    <span className="text-xs text-gray-400">{article.categories?.name}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Eye className="w-3 h-3" />{article.views}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        shareArticleToWhatsApp(article);
                      }}
                      className="p-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 text-[#25D366] hover:bg-[#25D366] hover:text-white transition-all cursor-pointer"
                      title="WhatsApp वर शेअर करा"
                    >
                      <WhatsAppIcon className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* People's choice summary */}
      <div className="rounded-2xl p-6
        bg-gradient-to-br from-brand-red/10 to-transparent
        dark:from-brand-red/20 dark:to-transparent
        backdrop-blur-xl border border-white/40 dark:border-white/10"
      >
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-brand-red" />
          <h3 className="font-black text-gray-900 dark:text-white text-base">Audience Overview</h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-xl bg-white/50 dark:bg-white/5">
            <MousePointerClick className="w-6 h-6 text-brand-red mx-auto mb-2" />
            <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.totalViews.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Total Reads (Impressions)</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-white/50 dark:bg-white/5">
            <FileText className="w-6 h-6 text-brand-red mx-auto mb-2" />
            <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.articles.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Published Articles</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-white/50 dark:bg-white/5">
            <BarChart3 className="w-6 h-6 text-brand-red mx-auto mb-2" />
            <p className="text-2xl font-black text-gray-900 dark:text-white">{stats.categories.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Active Categories</p>
          </div>
          <div className="text-center p-4 rounded-xl bg-white/50 dark:bg-white/5">
            <TrendingUp className="w-6 h-6 text-brand-red mx-auto mb-2" />
            <p className="text-2xl font-black text-gray-900 dark:text-white">
              {stats.articles > 0 ? Math.round(stats.totalViews / stats.articles).toLocaleString('en-IN') : 0}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Average Reads per Article</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CountryViewRow {
  country_code: string;
  country_name: string;
  views: number;
}

const CHART_COLORS = ['#e8192c','#0ea5e9','#22c55e','#f59e0b','#a855f7','#06b6d4','#f97316','#ec4899','#14b8a6','#64748b'];

function CountryPieChart() {
  const [data, setData] = useState<CountryViewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    supabase
      .from('country_views')
      .select('country_code, country_name, views')
      .order('views', { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (data) setData(data as CountryViewRow[]);
        setLoading(false);
      });
  }, []);

  const total = data.reduce((s, r) => s + r.views, 0);

  // Build pie slices
  let cursor = -Math.PI / 2;
  const slices = data.map((row, i) => {
    const pct = total > 0 ? row.views / total : 0;
    const angle = pct * 2 * Math.PI;
    const start = cursor;
    cursor += angle;
    const end = cursor;
    const r = 90;
    const cx = 110, cy = 110;
    const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end),   y2 = cy + r * Math.sin(end);
    const large = angle > Math.PI ? 1 : 0;
    const mid = start + angle / 2;
    const lx = cx + (r + 18) * Math.cos(mid);
    const ly = cy + (r + 18) * Math.sin(mid);
    return { ...row, pct, path: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`, lx, ly, color: CHART_COLORS[i % CHART_COLORS.length], i };
  });

  return (
    <div className="rounded-2xl p-6 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
      <div className="flex items-center gap-2 mb-5">
        <Globe className="w-5 h-5 text-brand-red" />
        <h3 className="font-black text-gray-900 dark:text-white text-base">Views by Country</h3>
        <span className="ml-auto text-xs text-gray-500 dark:text-gray-400">Total: {total.toLocaleString('en-IN')}</span>
      </div>
      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-brand-red/30 border-t-brand-red rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row gap-6 items-center">
          {/* SVG Pie */}
          <div className="flex-shrink-0">
            <svg viewBox="0 0 220 220" width={200} height={200} className="overflow-visible">
              {slices.map(s => (
                <path
                  key={s.country_code}
                  d={s.path}
                  fill={s.color}
                  opacity={hovered === null || hovered === s.i ? 1 : 0.45}
                  stroke="#000"
                  strokeWidth={hovered === s.i ? 2.5 : 1}
                  transform={hovered === s.i ? `translate(${Math.cos((-Math.PI/2) + (s.i + 0.5) * 2*Math.PI / slices.length) * 6}, ${Math.sin((-Math.PI/2) + (s.i + 0.5) * 2*Math.PI / slices.length) * 6})` : ''}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHovered(s.i)}
                  onMouseLeave={() => setHovered(null)}
                />
              ))}
              {/* Center hole */}
              <circle cx={110} cy={110} r={42} fill="transparent" className="dark:fill-transparent" style={{ fill: hovered !== null ? 'transparent' : 'transparent' }} />
              <text x={110} y={105} textAnchor="middle" className="fill-gray-700 dark:fill-white" fontSize={11} fontWeight="700">
                {hovered !== null ? slices[hovered]?.country_name : 'Total'}
              </text>
              <text x={110} y={122} textAnchor="middle" fill="#e8192c" fontSize={14} fontWeight="900">
                {hovered !== null ? `${(slices[hovered]?.pct * 100).toFixed(1)}%` : `${total.toLocaleString('en-IN')}`}
              </text>
            </svg>
          </div>

          {/* Legend */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
            {slices.map(s => (
              <div
                key={s.country_code}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl cursor-pointer transition-all ${hovered === s.i ? 'bg-black/10 dark:bg-white/10' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
                onMouseEnter={() => setHovered(s.i)}
                onMouseLeave={() => setHovered(null)}
              >
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: s.color }} />
                <span className="flex-1 text-xs font-semibold text-gray-700 dark:text-gray-300 truncate">{s.country_name}</span>
                <span className="text-xs font-black text-gray-900 dark:text-white tabular-nums">{(s.pct * 100).toFixed(1)}%</span>
                <span className="text-xs text-gray-400 tabular-nums">{s.views.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
