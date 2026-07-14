import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { navigate } from '../lib/router';
import type { ArticleWithCategory } from '../types/database';

interface TickerItem {
  id: string;
  text: string;
  articleId?: string;
}

export function BreakingTicker() {
  const [items, setItems] = useState<TickerItem[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [breakingRes, articlesRes] = await Promise.all([
        supabase.from('breaking_news').select('*').eq('is_active', true).order('display_order'),
        supabase.from('articles').select('*, categories(*)').order('published_at', { ascending: false }).limit(5),
      ]);

      const tickerItems: TickerItem[] = [];

      if (breakingRes.data && breakingRes.data.length > 0) {
        breakingRes.data.forEach((b: { id: string; text: string }) => {
          tickerItems.push({ id: `b-${b.id}`, text: b.text });
        });
      }

      if (articlesRes.data && articlesRes.data.length > 0) {
        (articlesRes.data as ArticleWithCategory[]).forEach((a) => {
          if (!tickerItems.some(t => t.articleId === a.id)) {
            tickerItems.push({ id: `a-${a.id}`, text: a.title, articleId: a.id });
          }
        });
      }

      setItems(tickerItems);
    };
    load();
  }, []);

  if (items.length === 0) return null;

  const repeated = [...items, ...items, ...items];

  return (
    <div className="bg-brand-red flex items-stretch overflow-hidden" style={{ minHeight: 40 }}>
      {/* Label */}
      <div className="flex items-center gap-2 bg-black text-white px-4 py-2 whitespace-nowrap flex-shrink-0 z-10">
        <span className="w-2 h-2 bg-brand-red rounded-full animate-pulse"></span>
        <span className="text-sm font-bold tracking-wide">ताजेजाजे</span>
        <ChevronRight className="w-4 h-4" />
      </div>

      {/* Scrolling text */}
      <div
        className="flex-1 overflow-hidden relative cursor-pointer"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="flex items-center h-full whitespace-nowrap text-white text-sm font-medium"
          style={{
            animation: isPaused ? 'none' : 'tickerScroll 22s linear infinite',
          }}
        >
          {repeated.map((item, i) => (
            <span
              key={`${item.id}-${i}`}
              className="mr-16 cursor-pointer hover:text-yellow-200 transition-colors"
              onClick={() => item.articleId ? navigate(`#/article/${item.articleId}`) : undefined}
            >
              <span className="inline-block w-1.5 h-1.5 bg-white/70 rounded-full mr-3 align-middle"></span>
              {item.text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
