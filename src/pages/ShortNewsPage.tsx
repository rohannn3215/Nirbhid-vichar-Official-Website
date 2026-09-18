import { useEffect, useState, useRef, useCallback } from 'react';
import { ChevronUp, ChevronDown, Clock, Share2, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { navigate, getArticleUrl } from '../lib/router';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { registerArticleView, registerShortNewsView } from '../lib/analytics';

const MONTHS_MR = ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टे', 'ऑक्टो', 'नोव्हे', 'डिसे'];

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_MR[d.getMonth()]}, ${d.getFullYear()}`;
}

interface FeedItem {
  id: string;
  type: 'article' | 'short';
  headline: string;
  summary: string | null;
  image_url: string | null;
  source: string | null;
  views: number;
  date: string;
  articleId?: string;
}

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1575320181282-9afab399332c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=1200&q=80',
];

import { injectJsonLd, generateBreadcrumbSchema } from '../lib/seo';

export function ShortNewsPage() {
  useDocumentMetadata({
    title: 'Short News',
    description: 'महाराष्ट्रातील आणि देशातील महत्वाच्या घडामोडी Short News स्वरूपात जलद वाचा.',
    canonicalPath: '#/short-news',
  });

  useEffect(() => {
    injectJsonLd(
      'breadcrumb-jsonld',
      generateBreadcrumbSchema([
        { name: 'मुख्यपृष्ठ', url: '/' },
        { name: 'Short News', url: '/#/short-news' },
      ])
    );
  }, []);

  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  const scrollToIndex = useCallback((index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(index, feed.length - 1));
    const target = container.children[clamped] as HTMLElement;
    if (target) container.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
  }, [feed.length]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      const [{ data: snData }, { data: artData }] = await Promise.all([
        supabase.from('short_news').select('*').eq('is_active', true).order('created_at', { ascending: false }),
        supabase.from('articles').select('*').order('published_at', { ascending: false }).limit(20)
      ]);

      // Articles formatted as Inshorts
      const articleFeed: FeedItem[] = (artData || []).map((a: any) => ({
        id: `art-${a.id}`,
        type: 'article' as const,
        headline: a.title,
        summary: a.excerpt || (a.content ? a.content.replace(/<[^>]*>/g, '').slice(0, 180) + '...' : null),
        image_url: a.image_url,
        source: 'निर्भीड विचार',
        views: a.views || 0,
        date: a.published_at || a.created_at,
        articleId: a.id,
      }));

      // Short news items
      const shortFeed: FeedItem[] = (snData || []).map((s: any) => ({
        id: `sn-${s.id}`,
        type: 'short' as const,
        headline: s.headline,
        summary: s.summary,
        image_url: s.image_url,
        source: s.source || 'Short News',
        views: s.views || 0,
        date: s.created_at,
      }));

      // Interleave / combine short news and articles, prioritizing items with explicit images
      const combinedFeed: FeedItem[] = [];
      const maxLength = Math.max(shortFeed.length, articleFeed.length);
      for (let i = 0; i < maxLength; i++) {
        if (i < shortFeed.length) combinedFeed.push(shortFeed[i]);
        if (i < articleFeed.length) combinedFeed.push(articleFeed[i]);
      }

      const newFeed = combinedFeed.length > 0 ? combinedFeed : shortFeed;
      
      const query = window.location.hash.split('?')[1] || '';
      const params = new URLSearchParams(query);
      const targetId = params.get('id');
      let targetIndex = 0;
      if (targetId) {
        const foundIndex = newFeed.findIndex(item => item.id === targetId);
        if (foundIndex !== -1) {
          targetIndex = foundIndex;
        }
      }

      setFeed(newFeed);
      setCurrentIndex(targetIndex);
      setLoading(false);

      if (targetIndex > 0) {
        setTimeout(() => scrollToIndex(targetIndex), 200);
      }
    };
    load();
  }, [scrollToIndex]);

  // Increment view on card view
  useEffect(() => {
    if (feed.length === 0 || currentIndex >= feed.length) return;
    const item = feed[currentIndex];
    if (viewedIds.has(item.id)) return;
    setViewedIds(prev => new Set(prev).add(item.id));
    if (item.type === 'article' && item.articleId) {
      registerArticleView(item.articleId).then((newViews) => {
        if (newViews !== null && typeof newViews === 'number') {
          setFeed(prev => prev.map(f => f.id === item.id ? { ...f, views: newViews } : f));
        }
      });
    } else if (item.type === 'short') {
      const snId = item.id.replace('sn-', '');
      registerShortNewsView(snId).then((newViews) => {
        if (newViews !== null && typeof newViews === 'number') {
          setFeed(prev => prev.map(f => f.id === item.id ? { ...f, views: newViews } : f));
        }
      });
    }
  }, [currentIndex, feed, viewedIds]);

  // IntersectionObserver to update currentIndex on scroll smoothly
  useEffect(() => {
    const container = containerRef.current;
    if (!container || feed.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-index'));
            if (!isNaN(idx)) {
              setCurrentIndex(idx);
            }
          }
        });
      },
      {
        root: container,
        threshold: 0.6,
      }
    );

    const children = Array.from(container.children);
    children.forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, [feed]);

  const goUp = () => scrollToIndex(Math.max(0, currentIndex - 1));
  const goDown = () => scrollToIndex(Math.min(feed.length - 1, currentIndex + 1));

  const shareItem = (item: FeedItem) => {
    const url = item.articleId
      ? getArticleUrl(item.articleId)
      : window.location.href;
    if (navigator.share) navigator.share({ title: item.headline, url });
    else navigator.clipboard.writeText(url);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <div className="w-12 h-12 border-4 border-brand-red/30 border-t-brand-red rounded-full animate-spin"></div>
      </div>
    );
  }

  if (feed.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-black text-white gap-4">
        <p className="text-gray-400 text-lg">कोणत्याही बातम्या नाहीत</p>
        <button onClick={() => navigate('#/')} className="text-brand-red font-semibold hover:underline">मुख्यपृष्ठावर जा</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-40 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-black border-b border-gray-900 z-30">
        <button onClick={() => navigate('#/')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" /><span className="text-sm font-semibold">Back</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-brand-red rounded-full animate-pulse"></span>
          <h1 className="text-white font-black text-base">Short News</h1>
        </div>
        <div className="text-gray-500 text-sm font-medium tabular-nums">{currentIndex + 1} / {feed.length}</div>
      </div>

      {/* Scrollable cards */}
      <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory no-scrollbar">
        {feed.map((item, i) => (
          <div key={item.id} data-index={i} className="snap-start h-full flex items-center justify-center relative overflow-hidden" style={{ height: '100%' }}>
            <div className="absolute inset-0">
              <img
                src={item.image_url || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]}
                alt={item.headline}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/70 to-black/95" />
            </div>

            <div className="relative z-10 max-w-lg w-full mx-4 px-6 py-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl max-h-[80vh] overflow-y-auto custom-scrollbar flex flex-col">
              {item.source && (
                <span className={`inline-block px-3 py-1 text-white text-xs font-bold rounded-full mb-4 self-start ${item.type === 'short' ? 'bg-black/60' : 'bg-brand-red'}`}>
                  {item.source}
                </span>
              )}

              <h2 className="text-white text-2xl font-black leading-tight mb-4">{item.headline}</h2>

              {item.summary && (
                <p className="text-gray-300 text-base leading-relaxed mb-5">{item.summary}</p>
              )}

              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4 text-gray-400 text-xs">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatDate(item.date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => shareItem(item)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors" title="शेअर करा">
                    <Share2 className="w-4 h-4" />
                  </button>
                  {item.articleId && (
                    <button onClick={() => navigate(`#/article/${item.articleId}`)}
                      className="px-4 py-2 bg-brand-red text-white text-sm font-bold rounded-full hover:bg-brand-red-dark transition-colors">
                      पूर्ण वाचा →
                    </button>
                  )}
                </div>
              </div>
            </div>

            {i === 0 && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-bounce z-20">
                <ChevronDown className="w-6 h-6 text-white/50" />
                <span className="text-white/40 text-xs font-medium">स्क्रोल करा</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation arrows */}
      <div className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 flex-col gap-3 z-30">
        <button onClick={goUp} disabled={currentIndex === 0}
          className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-30 transition-colors">
          <ChevronUp className="w-5 h-5" />
        </button>
        <button onClick={goDown} disabled={currentIndex === feed.length - 1}
          className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-30 transition-colors">
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gray-900 z-40">
        <div className="h-full bg-brand-red transition-all duration-300" style={{ width: `${((currentIndex + 1) / feed.length) * 100}%` }} />
      </div>
    </div>
  );
}
