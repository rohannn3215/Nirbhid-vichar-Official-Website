import { useEffect, useState, useMemo } from 'react';
import { Clock, Eye, Share2, Bookmark, ChevronLeft, Copy } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { NewsCard } from '../components/NewsCard';
import { AdSlot } from '../components/AdSlot';
import { navigate } from '../lib/router';
import type { ArticleWithCategory } from '../types/database';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { TrustedPartners } from '../components/TrustedPartners';

const MONTHS_MR = ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'];
const DAYS_MR = ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
function formatLongDate(iso: string) {
  const d = new Date(iso);
  return `${DAYS_MR[d.getDay()]}, ${d.getDate()} ${MONTHS_MR[d.getMonth()]}, ${d.getFullYear()}`;
}

function stripHtml(html: string) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

export function ArticlePage({ id }: { id: string }) {
  const [article, setArticle] = useState<ArticleWithCategory | null>(null);
  const [related, setRelated] = useState<ArticleWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useDocumentMetadata(
    article?.title || 'बातमी',
    article?.excerpt || (article?.content ? stripHtml(article.content).slice(0, 150) : ''),
    `#/article/${id}`
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      setLoading(true);
      const { data } = await supabase.from('articles').select('*, categories(*)').eq('id', id).maybeSingle();
      if (data) {
        setArticle(data as ArticleWithCategory);
        await supabase.from('articles').update({ views: (data.views || 0) + 1 }).eq('id', id);
        if (data.category_id) {
          const { data: rel } = await supabase.from('articles').select('*, categories(*)')
            .or(`category_id.eq.${data.category_id},tags.cs.{"cat:${data.category_id}"}`)
            .neq('id', id).order('published_at', { ascending: false }).limit(4);
          if (rel) setRelated(rel as ArticleWithCategory[]);
        }
      }
      setLoading(false);
    };
    load();
  }, [id]);

  const copyLink = () => { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const share = () => {
    if (navigator.share && article) navigator.share({ title: article.title, url: window.location.href });
    else copyLink();
  };

  // Split article content after the 3rd paragraph to inject an in-article ad
  const articleContentWithAd = useMemo(() => {
    const html = article?.content || '';
    const paragraphs = html.split(/(<\/p>\s*)/i);
    if (paragraphs.length <= 6) {
      return <div className="rich-content text-gray-800 dark:text-gray-200 text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />;
    }
    const before = paragraphs.slice(0, 6).join('');
    const after = paragraphs.slice(6).join('');
    return (
      <>
        <div className="rich-content text-gray-800 dark:text-gray-200 text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: before }} />
        <AdSlot format="rectangle" />
        <div className="rich-content text-gray-800 dark:text-gray-200 text-base leading-relaxed" dangerouslySetInnerHTML={{ __html: after }} />
      </>
    );
  }, [article?.content]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <div className="bg-gray-200 dark:bg-gray-800 animate-pulse h-8 rounded w-3/4"></div>
        <div className="bg-gray-200 dark:bg-gray-800 animate-pulse h-72 rounded-lg"></div>
        <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse h-4 rounded"></div>)}</div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 dark:text-gray-400 text-xl">बातमी आढळली नाही</p>
        <button onClick={() => navigate('#/')} className="mt-4 text-brand-red font-semibold hover:underline">मुख्यपृष्ठावर जा</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <article className="lg:col-span-2">
          {/* Back + share bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-200 dark:border-gray-800">
            <button onClick={() => window.history.back()}
              className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium">
              <ChevronLeft className="w-4 h-4" />मागे जा
            </button>
            <div className="flex items-center gap-2">
              <button onClick={copyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-full text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <Copy className="w-3 h-3" />{copied ? 'कॉपी झाले!' : 'लिंक कॉपी करा'}
              </button>
              <button onClick={share} className="p-1.5 rounded-full border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <Share2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button className="p-1.5 rounded-full border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <Bookmark className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {article.categories && (
            <button onClick={() => navigate(`#/category/${article.categories!.slug}`)}
              className="inline-block px-3 py-1 bg-brand-red text-white text-xs font-bold rounded mb-3 hover:bg-brand-red-dark transition-colors">
              {article.categories.name}
            </button>
          )}

          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white leading-tight mb-4 border-l-4 border-brand-red pl-4">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-5">
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{formatLongDate(article.published_at)}</span>
            <span className="flex items-center gap-1.5"><Eye className="w-4 h-4" />{article.views} Views</span>
            {article.author && <span className="text-gray-600 dark:text-gray-400"><strong>संपादक:</strong> {article.author}</span>}
          </div>

          {article.image_url && (
            <div className="rounded-lg overflow-hidden mb-6">
              <img src={article.image_url} alt={article.title} loading="lazy" className="w-full max-h-96 object-cover" />
            </div>
          )}

          {article.excerpt && (
            <p className="text-gray-700 dark:text-gray-300 text-base font-semibold leading-relaxed mb-6 border-l-4 border-brand-red pl-4 italic">
              {article.excerpt}
            </p>
          )}

          {articleContentWithAd}

          {article.tags && article.tags.filter(t => !t.startsWith('cat:')).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
              <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">टॅग:</span>
              {article.tags.filter(t => !t.startsWith('cat:')).map(tag => (
                <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm rounded-full">#{tag}</span>
              ))}
            </div>
          )}
        </article>

        {/* Sidebar */}
        <aside className="space-y-6">
          {related.length > 0 && (
            <div className="rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
              <h3 className="font-black text-gray-900 dark:text-white text-base mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-brand-red rounded-full"></span>संबंधित बातम्या
              </h3>
              <div className="space-y-1">
                {related.map(a => <NewsCard key={a.id} article={a} variant="horizontal" />)}
              </div>
            </div>
          )}
          
          {/* Trusted Local Partners */}
          <TrustedPartners />

          <AdSlot format="sidebar" desktopOnly />
        </aside>
      </div>
    </div>
  );
}
