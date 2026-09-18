import { useEffect, useState, useMemo, useRef } from 'react';
import { Clock, Share2, Bookmark, ChevronLeft, Copy, MessageCircle, BookOpen, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { NewsCard } from '../components/NewsCard';
import { AdSlot } from '../components/AdSlot';
import { navigate, getArticleUrl } from '../lib/router';
import type { ArticleWithCategory } from '../types/database';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { TrustedPartners } from '../components/TrustedPartners';
import { injectJsonLd, generateNewsArticleSchema, generateBreadcrumbSchema } from '../lib/seo';
import { registerArticleView } from '../lib/analytics';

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

function toMarathiDigits(num: number): string {
  const devanagariDigits = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return num.toString().replace(/\d/g, (digit) => devanagariDigits[parseInt(digit, 10)]);
}

function getReadingTimeText(contentHtml?: string | null, excerptText?: string | null): string {
  const cleanText = ((contentHtml || '') + ' ' + (excerptText || ''))
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanText) return 'वाचण्यासाठी वेळ: १ मिनिट';
  const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 180));
  const marathiNum = toMarathiDigits(minutes);
  return `वाचण्यासाठी वेळ: ${marathiNum} मिनिटे`;
}

export function ArticlePage({ id }: { id: string }) {
  const [article, setArticle] = useState<ArticleWithCategory | null>(null);
  const [related, setRelated] = useState<ArticleWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  const [fontSizeScale, setFontSizeScale] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('nv_article_font_scale');
      if (saved) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed) && parsed >= 0.85 && parsed <= 1.35) {
          return parsed;
        }
      }
    } catch {}
    return 1;
  });

  const articleRef = useRef<HTMLElement>(null);

  const changeFontSize = (delta: number) => {
    setFontSizeScale(prev => {
      const next = Math.min(1.35, Math.max(0.85, parseFloat((prev + delta).toFixed(2))));
      try {
        localStorage.setItem('nv_article_font_scale', next.toString());
      } catch {}
      return next;
    });
  };

  const resetFontSize = () => {
    setFontSizeScale(1);
    try {
      localStorage.setItem('nv_article_font_scale', '1');
    } catch {}
  };

  useDocumentMetadata({
    title: article?.title || 'बातमी',
    description: article?.excerpt || (article?.content ? stripHtml(article.content).slice(0, 160) : ''),
    canonicalPath: `article/${id}`,
    imageUrl: article?.image_url || undefined,
    pageType: 'article',
    author: article?.author || 'महेंद्रसिंह राजपूत',
    publishedAt: article?.published_at,
    updatedAt: article?.updated_at || article?.published_at,
    keywords: article?.tags ? article.tags.filter(t => !t.startsWith('cat:')) : undefined,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    let isMounted = true;

    const load = async () => {
      setLoading(true);

      const { data } = await supabase
        .from('articles')
        .select('*, categories(*)')
        .eq('id', id)
        .maybeSingle();

      if (data && isMounted) {
        const art = data as ArticleWithCategory;
        // Optimistically increment view count on screen immediately (+1)
        art.views = (art.views || 0) + 1;
        setArticle(art);
        setLoading(false);

        // Register view count in Supabase DB asynchronously
        registerArticleView(id).then((serverViews) => {
          if (isMounted && serverViews !== null && typeof serverViews === 'number' && serverViews > art.views) {
            setArticle(prev => prev ? { ...prev, views: serverViews } : null);
          }
        });

        // Inject Google NewsArticle Schema
        injectJsonLd(
          'article-jsonld',
          generateNewsArticleSchema({
            id: art.id,
            title: art.title,
            excerpt: art.excerpt,
            content: art.content,
            imageUrl: art.image_url,
            publishedAt: art.published_at,
            updatedAt: art.updated_at,
            author: art.author,
            categoryName: art.categories?.name,
          })
        );

        // Inject Breadcrumb Schema
        injectJsonLd(
          'breadcrumb-jsonld',
          generateBreadcrumbSchema([
            { name: 'मुख्यपृष्ठ', url: '/' },
            {
              name: art.categories?.name || 'बातम्या',
              url: art.categories ? `/category/${art.categories.slug}` : '/category/all',
            },
            { name: art.title, url: `/article/${art.id}` },
          ])
        );

        if (data.category_id) {
          const { data: rel } = await supabase
            .from('articles')
            .select('*, categories(*)')
            .or(`category_id.eq.${data.category_id},tags.cs.{"cat:${data.category_id}"}`)
            .neq('id', id)
            .order('published_at', { ascending: false })
            .limit(4);
          if (rel) setRelated(rel as ArticleWithCategory[]);
        }
      }
      setLoading(false);
    };
    load();
  }, [id]);

  useEffect(() => {
    if (!article) return;
    let ticking = false;

    const updateProgress = () => {
      if (!articleRef.current) return;
      const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;

      // Strictly 0% when at the top of the page
      if (currentScroll <= 10) {
        setReadProgress(0);
        ticking = false;
        return;
      }

      const el = articleRef.current;
      const rect = el.getBoundingClientRect();
      const articleTop = rect.top + currentScroll;
      const articleHeight = rect.height;
      const viewportHeight = window.innerHeight;

      const scrollStart = Math.max(0, articleTop - 120);
      const scrollEnd = Math.max(scrollStart + 10, articleTop + articleHeight - viewportHeight * 0.8);

      if (currentScroll <= scrollStart) {
        setReadProgress(0);
      } else if (currentScroll >= scrollEnd) {
        setReadProgress(100);
      } else {
        const pct = ((currentScroll - scrollStart) / (scrollEnd - scrollStart)) * 100;
        setReadProgress(Math.min(100, Math.max(0, pct)));
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [article?.id]);

  const copyLink = () => {
    const articleUrl = getArticleUrl(id);
    navigator.clipboard.writeText(articleUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const shareWhatsApp = () => {
    if (!article) return;
    const articleUrl = getArticleUrl(article.id);
    const message = `*${article.title}*\n\n${article.excerpt ? article.excerpt + '\n\n' : ''}संपूर्ण बातमी वाचण्यासाठी खालील लिंकवर क्लिक करा:\n${articleUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
  };

  const share = () => {
    if (navigator.share && article) {
      navigator.share({ title: article.title, url: getArticleUrl(article.id) });
    } else {
      shareWhatsApp();
    }
  };

  // Split article content after paragraph to inject an in-article ad & apply font scale
  const articleContentWithAd = useMemo(() => {
    const html = article?.content || '';
    const paragraphs = html.split(/(<\/p>\s*)/i);
    const styleObj = {
      fontSize: `${(fontSizeScale * 1).toFixed(3)}rem`,
      lineHeight: `${(fontSizeScale * 1.75).toFixed(3)}rem`,
    };

    if (paragraphs.length <= 6) {
      return (
        <div
          className="rich-content text-gray-800 dark:text-gray-200 transition-all duration-200"
          style={styleObj}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    const before = paragraphs.slice(0, 6).join('');
    const after = paragraphs.slice(6).join('');
    return (
      <>
        <div
          className="rich-content text-gray-800 dark:text-gray-200 transition-all duration-200"
          style={styleObj}
          dangerouslySetInnerHTML={{ __html: before }}
        />
        <AdSlot format="rectangle" />
        <div
          className="rich-content text-gray-800 dark:text-gray-200 transition-all duration-200"
          style={styleObj}
          dangerouslySetInnerHTML={{ __html: after }}
        />
      </>
    );
  }, [article?.content, fontSizeScale]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <div className="bg-gray-200 dark:bg-gray-800 animate-pulse h-8 rounded w-3/4"></div>
        <div className="bg-gray-200 dark:bg-gray-800 animate-pulse h-72 rounded-lg"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-gray-200 dark:bg-gray-800 animate-pulse h-4 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 dark:text-gray-400 text-xl">बातमी आढळली नाही</p>
        <button onClick={() => navigate('#/')} className="mt-4 text-brand-red font-semibold hover:underline">
          मुख्यपृष्ठावर जा
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Reading Progress Bar (Fixed Bottom, 2px thin, strictly starting at 0% from left) */}
      <div className="fixed bottom-0 left-0 right-0 z-[100] h-[2px] bg-black/10 dark:bg-white/10 pointer-events-none overflow-hidden">
        <div
          className="h-full bg-brand-red w-full origin-left transition-transform duration-100 ease-out will-change-transform shadow-sm"
          style={{ transform: `scaleX(${readProgress / 100})` }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <article ref={articleRef} className="lg:col-span-2">
          {/* Breadcrumb navigation */}
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <li>
                <button onClick={() => navigate('#/')} className="hover:text-brand-red transition-colors">
                  मुख्यपृष्ठ
                </button>
              </li>
              <li>/</li>
              {article.categories && (
                <>
                  <li>
                    <button
                      onClick={() => navigate(`#/category/${article.categories!.slug}`)}
                      className="hover:text-brand-red transition-colors"
                    >
                      {article.categories.name}
                    </button>
                  </li>
                  <li>/</li>
                </>
              )}
              <li className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[200px]">
                {article.title}
              </li>
            </ol>
          </nav>

          {/* Top action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={() => window.history.back()}
              className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium"
            >
              <ChevronLeft className="w-4 h-4" />मागे जा
            </button>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Text Size Adjuster Controls */}
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-white/10 p-1 rounded-full border border-gray-200 dark:border-white/10 select-none">
                <button
                  type="button"
                  onClick={() => changeFontSize(-0.1)}
                  disabled={fontSizeScale <= 0.85}
                  title="अक्षर लहान करा (A-)"
                  className="px-2 py-0.5 text-xs font-bold rounded-full hover:bg-white dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 transition-colors disabled:opacity-40 cursor-pointer"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={resetFontSize}
                  title="मूळ आकार (A)"
                  className="px-2 py-0.5 text-xs font-bold rounded-full hover:bg-white dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer"
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => changeFontSize(0.1)}
                  disabled={fontSizeScale >= 1.35}
                  title="अक्षर मोठे करा (A+)"
                  className="px-2.5 py-0.5 text-xs font-bold rounded-full hover:bg-white dark:hover:bg-white/20 text-gray-700 dark:text-gray-300 transition-colors disabled:opacity-40 cursor-pointer"
                >
                  A+
                </button>
              </div>

              <button
                onClick={shareWhatsApp}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                WhatsApp वर शेअर
              </button>
              <button
                onClick={copyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-full text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Copy className="w-3 h-3" />
                {copied ? 'कॉपि झाले!' : 'लिंक कॉपी करा'}
              </button>
              <button
                onClick={share}
                aria-label="शेअर करा"
                className="p-1.5 rounded-full border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Share2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button
                aria-label="बुकमार्क करा"
                className="p-1.5 rounded-full border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Bookmark className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {article.categories && (
            <button
              onClick={() => navigate(`#/category/${article.categories!.slug}`)}
              className="inline-block px-3 py-1 bg-brand-red text-white text-xs font-bold rounded mb-3 hover:bg-brand-red-dark transition-colors"
            >
              {article.categories.name}
            </button>
          )}

          {/* Article Main H1 Heading */}
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white leading-tight mb-4 border-l-4 border-brand-red pl-4">
            {article.title}
          </h1>

          {/* Article Header Metadata */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-5">
            <time dateTime={article.published_at} className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {formatLongDate(article.published_at)}
            </time>
            <span className="flex items-center gap-1.5 text-brand-red font-semibold">
              <BookOpen className="w-4 h-4" />
              {getReadingTimeText(article.content, article.excerpt)}
            </span>
            <span className="flex items-center gap-1.5 font-medium text-gray-600 dark:text-gray-400">
              <Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              {toMarathiDigits(article.views || 0)} व्ह्यूज
            </span>
            {article.author && (
              <span className="text-gray-600 dark:text-gray-400">
                <strong>संपादक:</strong> {article.author}
              </span>
            )}
          </div>

          {/* Featured Article Image */}
          {article.image_url && (
            <div className="rounded-lg overflow-hidden mb-6">
              <img
                src={article.image_url}
                alt={article.title}
                loading="eager"
                fetchPriority="high"
                width={800}
                height={450}
                className="w-full max-h-96 object-cover"
              />
            </div>
          )}

          {/* Excerpt */}
          {article.excerpt && (
            <p className="text-gray-700 dark:text-gray-300 text-base font-semibold leading-relaxed mb-6 border-l-4 border-brand-red pl-4 italic">
              {article.excerpt}
            </p>
          )}

          {/* Article Content */}
          {articleContentWithAd}

          {/* Article Tags */}
          {article.tags && article.tags.filter(t => !t.startsWith('cat:')).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
              <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">टॅग:</span>
              {article.tags
                .filter(t => !t.startsWith('cat:'))
                .map(tag => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
            </div>
          )}
        </article>

        {/* Sidebar */}
        <aside className="space-y-6">
          {related.length > 0 && (
            <div className="rounded-2xl p-5 bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-white/40 dark:border-white/10">
              <h2 className="font-black text-gray-900 dark:text-white text-base mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-brand-red rounded-full"></span>संबंधित बातम्या
              </h2>
              <div className="space-y-1">
                {related.map(a => (
                  <NewsCard key={a.id} article={a} variant="horizontal" />
                ))}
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
