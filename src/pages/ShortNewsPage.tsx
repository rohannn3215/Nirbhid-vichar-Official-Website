import { useEffect, useState, useRef, useCallback } from 'react';
import { ChevronUp, ChevronDown, Clock, Eye, Share2, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { navigate } from '../lib/router';
import { ReadAloud } from '../components/ReadAloud';
import type { ArticleWithCategory } from '../types/database';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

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

export function ShortNewsPage() {
  useDocumentMetadata(
    'थोडक्यात बातम्या',
    'महाराष्ट्रातील आणि देशातील महत्वाच्या घडामोडी थोडक्यात वाचा.',
    '#/short-news'
  );

  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      const [artRes, snRes] = await Promise.all([
        supabase.from('articles').select('*, categories(*)').order('published_at', { ascending: false }).limit(50),
        supabase.from('short_news').select('*').eq('is_active', true).order('display_order'),
      ]);

      const articleFeed: FeedItem[] = (artRes.data as ArticleWithCategory[] || []).map(a => ({
        id: `art-${a.id}`, type: 'article' as const,
        headline: a.title, summary: a.excerpt, image_url: a.image_url,
        source: a.categories?.name || null, views: a.views || 0,
        date: a.published_at, articleId: a.id,
      }));

      const shortFeed: FeedItem[] = (snRes.data || []).map((s: Record<string, unknown>) => ({
        id: `sn-${s.id as string}`, type: 'short' as const,
        headline: s.headline as string, summary: s.summary as string,
        image_url: s.image_url as string | null, source: s.source as string | null,
        views: s.views as number || 0, date: s.created_at as string,
      }));

      // Interleave: short news first, then articles
      setFeed([...shortFeed, ...articleFeed]);
      setLoading(false);
    };
    load();
  }, []);

  // Increment view on card view
  useEffect(() => {
    if (feed.length === 0 || currentIndex >= feed.length) return;
    const item = feed[currentIndex];
    if (viewedIds.has(item.id)) return;
    setViewedIds(prev => new Set(prev).add(item.id));
    if (item.type === 'article' && item.articleId) {
      supabase.from('articles').update({ views: item.views + 1 }).eq('id', item.articleId).then();
    } else if (item.type === 'short') {
      const snId = item.id.replace('sn-', '');
      supabase.from('short_news').update({ views: item.views + 1 }).eq('id', snId).then();
    }
  }, [currentIndex, feed, viewedIds]);

  const scrollToIndex = useCallback((index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(index, feed.length - 1));
    const target = container.children[clamped] as HTMLElement;
    if (target) container.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
  }, [feed.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const idx = Math.round(container.scrollTop / container.clientHeight);
        if (idx !== currentIndex) setCurrentIndex(idx);
        ticking = false;
      });
    };
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, [currentIndex]);

  const goUp = () => scrollToIndex(Math.max(0, currentIndex - 1));
  const goDown = () => scrollToIndex(Math.min(feed.length - 1, currentIndex + 1));

  const shareItem = (item: FeedItem) => {
    const url = item.articleId
      ? `${window.location.origin}/#/article/${item.articleId}`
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
          <ArrowLeft className="w-5 h-5" /><span className="text-sm font-semibold">परत</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-brand-red rounded-full animate-pulse"></span>
          <h1 className="text-white font-black text-base">थोडक्यात बातम्या</h1>
        </div>
        <div className="text-gray-500 text-sm font-medium tabular-nums">{currentIndex + 1} / {feed.length}</div>
      </div>

      {/* Scrollable cards */}
      <div ref={containerRef} className="flex-1 overflow-y-scroll snap-y snap-mandatory no-scrollbar">
        {feed.map((item, i) => (
          <div key={item.id} className="snap-start h-full flex items-center justify-center relative overflow-hidden" style={{ height: '100%' }}>
            <div className="absolute inset-0">
              <img
                loading="lazy"
                src={item.image_url || 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=800'}
                alt={item.headline}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/70 to-black/95" />
            </div>

            <div className="relative z-10 max-w-lg w-full mx-4 px-6 py-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
              {item.source && (
                <span className={`inline-block px-3 py-1 text-white text-xs font-bold rounded-full mb-4 ${item.type === 'short' ? 'bg-black/60' : 'bg-brand-red'}`}>
                  {item.source}
                </span>
              )}

              <h2 className="text-white text-2xl font-black leading-tight mb-4">{item.headline}</h2>

              {item.summary && (
                <p className="text-gray-300 text-base leading-relaxed mb-5 line-clamp-4">{item.summary}</p>
              )}

              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4 text-gray-400 text-xs">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{formatDate(item.date)}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{item.views} वाचन</span>
                </div>
                <div className="flex items-center gap-2">
                  <ReadAloud text={[item.headline, item.summary].filter(Boolean).join('. ')} />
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
