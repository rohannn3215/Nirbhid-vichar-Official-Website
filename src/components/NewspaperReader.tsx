import { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut,
  Download, Maximize2, Minimize2, BookOpen
} from 'lucide-react';
import { usePdfPages } from '../hooks/usePdfPages';

interface NewspaperReaderProps {
  title: string;
  pages: string[];          // pre-uploaded page images (if any)
  fileUrl?: string | null;  // PDF URL — will be rendered page-by-page
  onClose: () => void;
}

export function NewspaperReader({ title, pages: staticPages, fileUrl, onClose }: NewspaperReaderProps) {
  // If we have a PDF, render it page-by-page
  const { pages: pdfPages, state: pdfState, error: pdfError } = usePdfPages(
    fileUrl && staticPages.length === 0 ? fileUrl : null
  );

  // Use static page images if available, otherwise use rendered PDF pages
  const allPages = staticPages.length > 0 ? staticPages : pdfPages;
  const total = allPages.length;

  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [flipState, setFlipState] = useState<'idle' | 'flipping-next' | 'flipping-prev'>('idle');
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  // Lock scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Reset to page 0 when pages change
  useEffect(() => {
    setCurrent(0);
  }, [allPages.length]);

  const goNext = useCallback(() => {
    if (current >= total - 1 || flipState !== 'idle') return;
    setFlipState('flipping-next');
    setTimeout(() => {
      setCurrent(c => c + 1);
      setFlipState('idle');
    }, 500);
  }, [current, total, flipState]);

  const goPrev = useCallback(() => {
    if (current <= 0 || flipState !== 'idle') return;
    setFlipState('flipping-prev');
    setTimeout(() => {
      setCurrent(c => c - 1);
      setFlipState('idle');
    }, 500);
  }, [current, flipState]);

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goNext(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goPrev(); }
      else if (e.key === 'Escape') onClose();
      else if (e.key === '+') setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)));
      else if (e.key === '-') setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)));
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goNext, goPrev, onClose]);

  // Touch handlers
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    const dy = Math.abs(touchStartY.current - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 50 && Math.abs(dx) > dy) {
      if (dx > 0) goNext(); else goPrev();
    }
  };

  const toggleFullscreen = () => {
    if (!fullscreen) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
    setFullscreen(f => !f);
  };

  const isLoading = staticPages.length === 0 && pdfState === 'loading';
  const isError = staticPages.length === 0 && pdfState === 'error';

  // ── Loading state ──
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-brand-red/20 border-t-brand-red rounded-full animate-spin"></div>
          <BookOpen className="w-7 h-7 text-brand-red absolute inset-0 m-auto" />
        </div>
        <div className="text-center">
          <h3 className="text-white font-black text-lg mb-1">{title}</h3>
          <p className="text-gray-400 text-sm">PDF लोड होत आहे... पृष्ठे तयार होत आहेत</p>
        </div>
        {allPages.length > 0 && (
          <p className="text-brand-red text-sm font-bold">{allPages.length} पृष्ठे तयार</p>
        )}
        <button onClick={onClose} className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold transition-colors">
          बंद करा
        </button>
      </div>
    );
  }

  // ── Error state ──
  if (isError) {
    return (
      <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center gap-4">
        <p className="text-red-400 text-lg font-bold">PDF लोड करता आला नाही</p>
        <p className="text-gray-400 text-sm">{pdfError}</p>
        {fileUrl && (
          <a href={fileUrl} target="_blank" rel="noopener noreferrer"
            className="px-4 py-2 bg-brand-red text-white rounded-xl text-sm font-semibold hover:bg-brand-red-dark transition-colors">
            PDF नवीन टॅबमध्ये उघडा
          </a>
        )}
        <button onClick={onClose} className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold transition-colors">
          बंद करा
        </button>
      </div>
    );
  }

  // ── Reader UI ──
  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col select-none">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/90 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
          <h3 className="text-white font-black text-sm sm:text-base truncate">{title}</h3>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-gray-400 text-sm font-mono mr-2 hidden sm:block">
            {current + 1} / {total}
          </span>
          <button onClick={() => setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)))}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-white text-xs font-bold w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)))}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-white/20 mx-1" />
          {fileUrl && (
            <a href={fileUrl} download
              className="p-2 rounded-full bg-brand-red/20 hover:bg-brand-red text-brand-red hover:text-white transition-colors"
              title="PDF डाउनलोड करा">
              <Download className="w-4 h-4" />
            </a>
          )}
          <button onClick={toggleFullscreen}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors hidden sm:flex">
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ── Page viewer with 3D book flip ── */}
      <div
        className="flex-1 flex items-center justify-center overflow-hidden relative"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{ perspective: '2000px' }}
      >
        {/* Prev arrow */}
        <button
          onClick={goPrev}
          disabled={current === 0 || flipState !== 'idle'}
          className="absolute left-3 z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 flex items-center justify-center text-white disabled:opacity-20 transition-all hover:scale-110 disabled:hover:scale-100"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Book page container with 3D flip */}
        <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
          {/* Shadow under the book */}
          <div className="absolute inset-0 bg-black/50 blur-2xl rounded-lg translate-y-6 scale-95 pointer-events-none" />

          {/* Current page (base layer) */}
          <div
            className="relative"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.25s ease',
            }}
          >
            <img
              src={allPages[current]}
              alt={`पृष्ठ ${current + 1}`}
              className="max-h-[calc(100vh-160px)] max-w-[calc(100vw-80px)] object-contain rounded-sm shadow-2xl"
              draggable={false}
            />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-bold">
              {current + 1} / {total}
            </div>
          </div>

          {/* Flipping page overlay */}
          {flipState !== 'idle' && (
            <div
              className="absolute inset-0"
              style={{
                transformStyle: 'preserve-3d',
                transformOrigin: flipState === 'flipping-next' ? 'left center' : 'right center',
                animation: `${flipState === 'flipping-next' ? 'bookFlipNext' : 'bookFlipPrev'} 0.5s ease-in-out forwards`,
                zIndex: 10,
              }}
            >
              {/* Front face: current page */}
              <div
                className="absolute inset-0 rounded-sm shadow-2xl overflow-hidden"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <img
                  src={allPages[current]}
                  alt=""
                  className="max-h-[calc(100vh-160px)] max-w-[calc(100vw-80px)] object-contain"
                  draggable={false}
                />
                {/* Glossy highlight */}
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(0,0,0,0.1) 100%)' }} />
              </div>

              {/* Back face: next/prev page */}
              <div
                className="absolute inset-0 rounded-sm shadow-2xl overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                }}
              >
                <img
                  src={allPages[flipState === 'flipping-next' ? current + 1 : current - 1]}
                  alt=""
                  className="max-h-[calc(100vh-160px)] max-w-[calc(100vw-80px)] object-contain"
                  draggable={false}
                />
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(270deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.1) 50%, rgba(0,0,0,0.1) 100%)' }} />
              </div>
            </div>
          )}
        </div>

        {/* Next arrow */}
        <button
          onClick={goNext}
          disabled={current === total - 1 || flipState !== 'idle'}
          className="absolute right-3 z-20 w-12 h-12 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 flex items-center justify-center text-white disabled:opacity-20 transition-all hover:scale-110 disabled:hover:scale-100"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Tap zones (mobile) */}
        <div className="absolute inset-y-0 left-0 w-1/4 z-0" onClick={goPrev} />
        <div className="absolute inset-y-0 right-0 w-1/4 z-0" onClick={goNext} />
      </div>

      {/* ── Thumbnail strip ── */}
      {total > 1 && (
        <div className="flex items-center gap-2 px-4 py-3 bg-black/90 border-t border-white/10 overflow-x-auto no-scrollbar flex-shrink-0">
          {allPages.map((pg, i) => (
            <button
              key={i}
              onClick={() => { if (flipState === 'idle') setCurrent(i); }}
              className={`flex-shrink-0 transition-all ${
                i === current
                  ? 'ring-2 ring-brand-red ring-offset-2 ring-offset-black scale-110 opacity-100'
                  : 'opacity-50 hover:opacity-80'
              }`}
            >
              <img src={pg} alt="" className="h-14 w-10 object-cover rounded" />
            </button>
          ))}
        </div>
      )}

      {/* Keyboard hint */}
      <div className="absolute bottom-20 right-4 text-white/20 text-xs hidden lg:block pointer-events-none">
        ← → arrow keys
      </div>
    </div>
  );
}
