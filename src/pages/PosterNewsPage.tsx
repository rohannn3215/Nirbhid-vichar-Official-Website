import { useEffect, useState, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, Share2, ZoomIn, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { navigate } from '../lib/router';
import type { PosterNewsItem } from '../types/database';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';
import { registerPosterNewsView } from '../lib/analytics';

const MONTHS_MR = ['जाने', 'फेब्रु', 'मार्च', 'एप्रि', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टे', 'ऑक्टो', 'नोव्हे', 'डिसे'];
function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_MR[d.getMonth()]} ${d.getFullYear()}`;
}

import { injectJsonLd, generateBreadcrumbSchema } from '../lib/seo';

export function PosterNewsPage() {
  useDocumentMetadata({
    title: 'Poster News',
    description: 'निर्भीड विचार वर महत्त्वाच्या घडामोडींचे दैनिक बातमी Poster News वाचा आणि पहा.',
    canonicalPath: '#/poster-news',
  });

  useEffect(() => {
    injectJsonLd(
      'breadcrumb-jsonld',
      generateBreadcrumbSchema([
        { name: 'मुख्यपृष्ठ', url: '/' },
        { name: 'Poster News', url: '/#/poster-news' },
      ])
    );
  }, []);

  const [posters, setPosters] = useState<PosterNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    window.scrollTo(0, 0);
    supabase
      .from('poster_news')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) {
          const loadedPosters = data as PosterNewsItem[];
          setPosters(loadedPosters);

          const query = window.location.hash.split('?')[1] || '';
          const params = new URLSearchParams(query);
          const targetId = params.get('id');
          if (targetId) {
            const idx = loadedPosters.findIndex(p => p.id === targetId);
            if (idx !== -1) {
              setCurrentIndex(idx);
              setTimeout(() => {
                const track = trackRef.current;
                if (track) {
                  const card = track.children[idx] as HTMLElement;
                  if (card) card.scrollIntoView({ inline: 'center', block: 'nearest' });
                }
              }, 200);
            }
          }
        }
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (posters.length === 0 || currentIndex >= posters.length) return;
    const poster = posters[currentIndex];
    if (viewedIds.has(poster.id)) return;
    setViewedIds(prev => new Set(prev).add(poster.id));
    registerPosterNewsView(poster.id);
  }, [currentIndex, posters, viewedIds]);

  const scrollToIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(idx, posters.length - 1));
    setCurrentIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement;
    if (card) card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [posters.length]);

  const prev = () => scrollToIndex(currentIndex - 1);
  const next = () => scrollToIndex(currentIndex + 1);

  // IntersectionObserver to update currentIndex on scroll smoothly
  useEffect(() => {
    const track = trackRef.current;
    if (!track || posters.length === 0) return;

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
        root: track,
        threshold: 0.5,
      }
    );

    const children = Array.from(track.children);
    children.forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, [posters]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'ArrowRight') setLightboxIndex(i => Math.min((i ?? 0) + 1, posters.length - 1));
      if (e.key === 'ArrowLeft')  setLightboxIndex(i => Math.max((i ?? 0) - 1, 0));
      if (e.key === 'Escape')     setLightboxIndex(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, posters.length]);

  const sharePoster = (poster: PosterNewsItem) => {
    const url = window.location.href;
    if (navigator.share) navigator.share({ title: poster.headline, url });
    else navigator.clipboard.writeText(url);
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <div className="w-12 h-12 border-4 border-brand-red/30 border-t-brand-red rounded-full animate-spin"></div>
      </div>
    );
  }

  if (posters.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-black text-white gap-4">
        <p className="text-gray-400 text-lg">कोणतेही पोस्टर नाहीत</p>
        <button onClick={() => navigate('#/')} className="text-brand-red font-semibold hover:underline">मुख्यपृष्ठावर जा</button>
      </div>
    );
  }

  const activePoster = posters[currentIndex];

  return (
    <div className="fixed inset-0 bg-black z-40 flex flex-col">

      {/* Glassmorphism top bar */}
      <div className="glass-bar flex items-center justify-between px-4 py-3 z-30 flex-shrink-0">
        <button onClick={() => navigate('#/')} className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" /><span className="text-sm font-semibold hidden sm:inline">Back</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-brand-red rounded-full animate-pulse"></span>
          <h1 className="text-white font-black text-base sm:text-lg">Poster News</h1>
        </div>
        <div className="glass-pill text-gray-200 text-sm font-medium tabular-nums px-3 py-1">
          {currentIndex + 1} / {posters.length}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-gray-900 flex-shrink-0">
        <div className="h-full bg-gradient-to-r from-brand-red to-brand-red-dark transition-all duration-500 ease-out" style={{ width: `${((currentIndex + 1) / posters.length) * 100}%` }} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Active poster info card (glassmorphism) */}
        <div className="px-4 sm:px-6 pt-4 pb-3 flex-shrink-0">
          <div className="glass-info-card rounded-2xl px-4 py-3 flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-red rounded-full mb-2">
                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                <span className="text-white text-xs font-black tracking-wide">निर्भीड विचार</span>
              </span>
              <h2 className="text-white text-lg sm:text-xl font-black leading-tight line-clamp-2">
                {activePoster.headline}
              </h2>
              {activePoster.summary && (
                <p className="text-gray-300 text-xs sm:text-sm mt-1 line-clamp-2">{activePoster.summary}</p>
              )}
              <p className="text-gray-500 text-xs mt-1.5">{formatDate(activePoster.created_at)}</p>
            </div>
            <button onClick={() => sharePoster(activePoster)} className="p-2.5 rounded-xl glass-btn text-white transition-all flex-shrink-0">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal gallery track */}
        <div className="relative flex-1 flex items-center min-h-0 px-2 sm:px-4">
          {/* Scrollable track */}
          <div
            ref={trackRef}
            className="flex-1 flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar px-14 sm:px-20 py-4 snap-x snap-mandatory h-full"
          >
            {posters.map((poster, i) => {
              const isActive = i === currentIndex;
              return (
                <div
                  key={poster.id}
                  data-index={i}
                  onClick={() => { scrollToIndex(i); if (isActive) setLightboxIndex(i); }}
                  className={`poster-card snap-center flex-shrink-0 relative rounded-2xl overflow-hidden cursor-pointer group transition-all duration-500 ${isActive ? 'poster-card-active' : ''}`}
                  style={{
                    width: isActive ? 'min(300px, 70vw)' : 'min(160px, 38vw)',
                    height: isActive ? 'min(440px, 60vh)' : 'min(260px, 36vh)',
                    opacity: isActive ? 1 : 0.4,
                    transform: isActive ? 'scale(1)' : 'scale(0.9)',
                  }}
                >
                  <img
                    src={poster.image_url}
                    alt={poster.headline}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {/* Bottom gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                  {/* Zoom hint on active */}
                  {isActive && (
                    <div className="absolute top-3 right-3 p-2 glass-btn rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                      <ZoomIn className="w-4 h-4 text-white" />
                    </div>
                  )}

                  {/* Glass number badge on inactive cards */}
                  {!isActive && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 glass-pill text-white/80 text-xs font-bold px-2.5 py-1">{i + 1}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation pill and Dot indicators */}
        <div className="flex flex-col items-center gap-4 pb-6 flex-shrink-0">
          {/* Combined Navigation Buttons Pill */}
          <div className="flex items-center gap-1 bg-white/10 backdrop-blur-xl border border-white/15 px-3 py-1.5 rounded-full shadow-xl">
            <button
              onClick={prev}
              disabled={currentIndex === 0}
              className="p-2 text-white hover:text-brand-red disabled:opacity-20 transition-colors"
              aria-label="मागील"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="w-[1px] h-4 bg-white/10 mx-1" />
            <button
              onClick={next}
              disabled={currentIndex === posters.length - 1}
              className="p-2 text-white hover:text-brand-red disabled:opacity-20 transition-colors"
              aria-label="पुढील"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Dot indicators */}
          <div className="flex items-center justify-center gap-1.5">
            {posters.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollToIndex(i)}
                className="transition-all duration-300 rounded-full"
                style={{
                  width: i === currentIndex ? 20 : 6,
                  height: 6,
                  background: i === currentIndex ? '#e8192c' : 'rgba(255,255,255,0.25)',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 lightbox-enter"
          onClick={() => setLightboxIndex(null)}
        >
          <button className="absolute top-4 right-4 p-2.5 rounded-full glass-btn text-white transition-colors z-10">
            <X className="w-6 h-6" />
          </button>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass-btn text-white transition-colors z-10 disabled:opacity-20"
            disabled={lightboxIndex === 0}
            onClick={e => { e.stopPropagation(); setLightboxIndex(i => Math.max((i ?? 0) - 1, 0)); }}
          >
            <ChevronLeft className="w-7 h-7" />
          </button>
          <img
            src={posters[lightboxIndex].image_url}
            alt={posters[lightboxIndex].headline}
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl lightbox-img-enter"
            onClick={e => e.stopPropagation()}
          />
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass-btn text-white transition-colors z-10 disabled:opacity-20"
            disabled={lightboxIndex === posters.length - 1}
            onClick={e => { e.stopPropagation(); setLightboxIndex(i => Math.min((i ?? 0) + 1, posters.length - 1)); }}
          >
            <ChevronRight className="w-7 h-7" />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center max-w-lg px-4 glass-info-card rounded-2xl py-3">
            <p className="text-white font-bold text-sm sm:text-base">{posters[lightboxIndex].headline}</p>
            <p className="text-white/50 text-xs mt-1">{lightboxIndex + 1} / {posters.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}
