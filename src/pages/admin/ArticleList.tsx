import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Eye, Star, Zap, Search, Bell, LayoutDashboard, ChevronDown, FileText } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { navigate } from '../../lib/router';
import type { ArticleWithCategory } from '../../types/database';
import { sendPushNotification } from '../../lib/pushNotifications';
import { WhatsAppIcon, shareArticleToWhatsApp } from '../../lib/whatsapp';
import { loadArticleDraft, clearArticleDraft, formatDraftTime, type ArticleDraft } from '../../lib/articleDraft';

const MONTHS_MR = ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टे', 'ऑक्टो', 'नोव्हे', 'डिसे'];

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_MR[d.getMonth()]}, ${d.getFullYear()}`;
}

export function ArticleList() {
  const [articles, setArticles] = useState<ArticleWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [pushing, setPushing] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loadStep, setLoadStep] = useState<number>(0);
  const [draft, setDraft] = useState<ArticleDraft | null>(() => loadArticleDraft());

  useEffect(() => {
    const checkDraft = () => setDraft(loadArticleDraft());
    window.addEventListener('article_draft_updated', checkDraft);
    window.addEventListener('storage', checkDraft);
    window.addEventListener('focus', checkDraft);
    return () => {
      window.removeEventListener('article_draft_updated', checkDraft);
      window.removeEventListener('storage', checkDraft);
      window.removeEventListener('focus', checkDraft);
    };
  }, []);

  const loadArticles = async () => {
    setLoading(true);
    const { data } = await supabase.from('articles').select('*, categories(*)').order('created_at', { ascending: false });
    if (data) setArticles(data as ArticleWithCategory[]);
    setLoading(false);
  };

  useEffect(() => { loadArticles(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this news?')) return;
    setDeleting(id);
    await supabase.from('articles').delete().eq('id', id);
    setArticles(prev => prev.filter(a => a.id !== id));
    setDeleting(null);
  };

  const handleSendPush = async (article: ArticleWithCategory) => {
    if (!confirm(`"${article.title}" या बातमीचे पुश नोटिफिकेशन सर्वांना पाठवायचे आहे का?`)) return;
    setPushing(article.id);
    const res = await sendPushNotification({
      title: article.title,
      excerpt: article.excerpt || undefined,
      image_url: article.image_url || undefined,
      articleId: article.id,
    });
    setPushing(null);
    if (res.success) {
      alert('🔔 नोटिफिकेशन यशस्वीरित्या पाठवले गेले!');
    } else {
      alert(`त्रुटी: ${res.error || 'नोटिफिकेशन पाठवता आले नाही'}`);
    }
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    await supabase.from('articles').update({ is_featured: !current }).eq('id', id);
    setArticles(prev => prev.map(a => a.id === id ? { ...a, is_featured: !current } : a));
  };

  const toggleBreaking = async (id: string, current: boolean) => {
    await supabase.from('articles').update({ is_breaking: !current }).eq('id', id);
    setArticles(prev => prev.map(a => a.id === id ? { ...a, is_breaking: !current } : a));
  };

  const filtered = articles.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.categories?.name.toLowerCase().includes(search.toLowerCase())
  );

  // Progressive Limit Logic:
  // Step 0: 10 articles
  // Step 1: 60 articles (+50)
  // Step 2: 110 articles (+50)
  // Step 3+: Show all articles
  const getVisibleLimit = (step: number) => {
    if (step === 0) return 10;
    if (step === 1) return 60;
    if (step === 2) return 110;
    return Infinity;
  };

  const visibleLimit = getVisibleLimit(loadStep);
  const visibleArticles = filtered.slice(0, visibleLimit);
  const hasMore = visibleLimit < filtered.length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white">All News</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Showing {visibleArticles.length} of {articles.length} articles</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => navigate('#/admin')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-white/10 hover:bg-brand-red hover:text-white dark:hover:bg-brand-red dark:hover:text-white text-gray-800 dark:text-gray-200 rounded-xl font-bold text-sm transition-colors shadow-sm cursor-pointer"
            title="Go to Dashboard"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => navigate('#/admin/articles/new')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg cursor-pointer ${
              draft
                ? 'bg-gradient-to-r from-amber-600 to-brand-red hover:from-amber-700 hover:to-brand-red-dark text-white shadow-amber-600/25 ring-2 ring-amber-400/40 animate-pulse'
                : 'bg-brand-red hover:bg-brand-red-dark text-white shadow-brand-red/20'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{draft ? 'Continue Editing' : 'Upload News'}</span>
          </button>
        </div>
      </div>

      {/* Unfinished News Draft Found Banner */}
      {draft && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-brand-red/10 to-amber-500/15 border-2 border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-amber-500/5 animate-fade-in">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center font-bold shadow-md shadow-amber-500/25 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-gray-900 dark:text-white">
                  अपूर्ण बातमी मसुदा (Unfinished News Draft)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                  कॅश सेव्ह (Saved in Cache)
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 truncate max-w-xl font-medium">
                "{draft.title ? draft.title : 'शीर्षक नसलेली बातमी (Untitled News)'}" • {formatDraftTime(draft.updatedAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => navigate('#/admin/articles/new')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-red hover:bg-brand-red-dark text-white rounded-xl text-xs font-black shadow-lg shadow-brand-red/25 transition-all active:scale-95 cursor-pointer"
            >
              <Edit className="w-4 h-4" />
              <span>Continue Editing (मसुदा सुरू ठेवा)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm('तुम्हाला हा मसुदा कायमचा काढून टाकायचा आहे का? (Are you sure you want to discard this draft?)')) {
                  clearArticleDraft();
                  setDraft(null);
                }
              }}
              className="px-3 py-2.5 bg-gray-100 dark:bg-white/10 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 text-gray-600 dark:text-gray-300 rounded-xl text-xs font-bold transition-all border border-gray-200 dark:border-white/10 cursor-pointer"
              title="Discard Draft"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text" placeholder="Search news..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl
            bg-white/60 dark:bg-white/5 backdrop-blur-md
            border border-white/40 dark:border-white/10
            text-gray-900 dark:text-white placeholder-gray-400
            focus:outline-none focus:ring-2 focus:ring-brand-red text-sm transition-colors"
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden
        bg-white/60 dark:bg-white/5 backdrop-blur-xl
        border border-white/40 dark:border-white/10"
      >
        {loading ? (
          <div className="p-8 text-center text-gray-400">लोड होत आहे...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-400 mb-3">No articles found</p>
            <button onClick={() => navigate('#/admin/articles/new')}
              className="px-4 py-2 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors">
              Upload first news
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200/50 dark:border-white/10 bg-gray-50/50 dark:bg-white/5">
                  <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">News</th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Category</th>
                  <th className="text-center px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Views</th>
                  <th className="text-center px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Featured</th>
                  <th className="text-center px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Breaking</th>
                  <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Date</th>
                  <th className="text-center px-4 py-3 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/50 dark:divide-white/5">
                {visibleArticles.map(article => (
                  <tr key={article.id} className="hover:bg-white/50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 max-w-xs">
                      <div className="flex items-start gap-3">
                        {article.image_url && (
                          <img src={article.image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        )}
                        <p className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2">{article.title}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 bg-brand-red/10 text-brand-red text-xs font-semibold rounded">{article.categories?.name || '-'}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="flex items-center justify-center gap-1 text-gray-700 dark:text-gray-300 text-sm">
                        <Eye className="w-3.5 h-3.5" /> {article.views}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => toggleFeatured(article.id, article.is_featured)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center mx-auto transition-colors ${article.is_featured ? 'bg-yellow-400 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400 hover:bg-yellow-100'}`}>
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => toggleBreaking(article.id, article.is_breaking)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center mx-auto transition-colors ${article.is_breaking ? 'bg-brand-red text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400 hover:bg-red-100'}`}>
                        <Zap className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-sm whitespace-nowrap">{formatDate(article.published_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => shareArticleToWhatsApp(article)}
                          className="p-1.5 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 text-[#25D366] transition-colors" title="WhatsApp वर शेअर करा">
                          <WhatsAppIcon className="w-4 h-4 fill-current" />
                        </button>
                        <button onClick={() => handleSendPush(article)} disabled={pushing === article.id}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-brand-red transition-colors disabled:opacity-50" title="नोटिफिकेशन पाठवा">
                          {pushing === article.id ? <span className="w-4 h-4 border-2 border-brand-red/30 border-t-brand-red rounded-full animate-spin"></span> : <Bell className="w-4 h-4" />}
                        </button>
                        <button onClick={() => navigate(`#/admin/articles/${article.id}/edit`)}
                          className="p-1.5 rounded-lg hover:bg-brand-red/10 text-brand-red transition-colors" title="Edit">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => navigate(`#/article/${article.id}`)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(article.id)} disabled={deleting === article.id}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors disabled:opacity-50" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Load More Button */}
            {hasMore && (
              <div className="p-4 text-center border-t border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/5">
                <button
                  onClick={() => setLoadStep(prev => prev + 1)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-brand-red text-white hover:bg-brand-red-dark font-bold text-sm rounded-xl transition-all shadow-md shadow-brand-red/20 cursor-pointer active:scale-95"
                >
                  <ChevronDown className="w-4 h-4" />
                  <span>
                    {loadStep === 2
                      ? `Show All Remaining Articles (${filtered.length - visibleArticles.length} more)`
                      : `Load More Articles (+50)`}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
