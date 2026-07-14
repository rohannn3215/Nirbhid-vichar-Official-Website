import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, Maximize2 } from 'lucide-react';

// Dummy newspaper front page images from Pexels
const DUMMY_PAGES = [
  'https://images.pexels.com/photos/97050/pexels-photo-97050.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/518543/pexels-photo-518543.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/3944454/pexels-photo-3944454.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1591056/pexels-photo-1591056.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/1435752/pexels-photo-1435752.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/3944454/pexels-photo-3944454.jpeg?auto=compress&cs=tinysrgb&w=800',
];

interface BookReaderProps {
  title: string;
  coverImage?: string | null;
  fileUrl: string;
  onClose: () => void;
}

export function BookReader({ title, coverImage, fileUrl, onClose }: BookReaderProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [flipping, setFlipping] = useState<'left' | 'right' | null>(null);
  const [zoom, setZoom] = useState(1);
  const [showPdf, setShowPdf] = useState(false);

  const pages = coverImage ? [coverImage, ...DUMMY_PAGES] : DUMMY_PAGES;
  const totalPages = pages.length;

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const goTo = (dir: 'left' | 'right') => {
    if (flipping) return;
    const next = dir === 'right' ? currentPage + 1 : currentPage - 1;
    if (next < 0 || next >= totalPages) return;
    setFlipping(dir);
    setTimeout(() => {
      setCurrentPage(next);
      setFlipping(null);
    }, 400);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') goTo('right');
    if (e.key === 'ArrowLeft') goTo('left');
    if (e.key === 'Escape') onClose();
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, flipping]);

  if (showPdf) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 bg-black/90 border-b border-gray-800">
          <h3 className="text-white font-black text-base">{title}</h3>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowPdf(false)}
              className="px-3 py-1.5 bg-brand-red/20 text-brand-red border border-brand-red/30 rounded-lg text-sm font-semibold hover:bg-brand-red hover:text-white transition-colors">
              पृष्ठ दृश्य
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800 text-gray-400 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <iframe src={fileUrl} className="flex-1 w-full border-0" title={title} />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3
        bg-white/5 backdrop-blur-xl border-b border-white/10 z-10">
        <h3 className="text-white font-black text-base truncate max-w-xs">{title}</h3>
        <div className="flex items-center gap-2">
          {/* Zoom */}
          <button onClick={() => setZoom(z => Math.max(0.5, z - 0.2))} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-white text-xs font-bold w-10 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(2, z + 0.2))} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="w-px h-6 bg-white/20 mx-1"></div>

          {/* PDF view */}
          <button onClick={() => setShowPdf(true)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors" title="PDF उघडा">
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Download */}
          <a href={fileUrl} download className="p-2 rounded-full bg-brand-red/20 hover:bg-brand-red text-brand-red hover:text-white transition-colors">
            <Download className="w-4 h-4" />
          </a>

          <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Book container */}
      <div className="flex items-center justify-center flex-1 w-full px-4 sm:px-16 pt-16 pb-20">
        <div className="relative flex items-center justify-center gap-4">
          {/* Prev button */}
          <button
            onClick={() => goTo('left')}
            disabled={currentPage === 0 || !!flipping}
            className="absolute -left-4 sm:-left-14 z-10 w-12 h-12 rounded-full
              bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center
              text-white hover:bg-white/20 disabled:opacity-30 transition-all hover:scale-110"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Book pages */}
          <div className="relative" style={{ perspective: '1200px' }}>
            {/* Book shadow */}
            <div className="absolute inset-0 bg-black/50 blur-xl rounded-lg transform translate-y-4 scale-95"></div>

            {/* Page */}
            <div
              className="relative rounded-lg overflow-hidden shadow-2xl"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 0.3s ease',
              }}
            >
              {/* Current page */}
              <div
                className="relative"
                style={{
                  animation: flipping
                    ? `${flipping === 'right' ? 'pageFlipRight' : 'pageFlipLeft'} 0.4s ease-in-out`
                    : 'none',
                }}
              >
                <img
                  src={pages[currentPage]}
                  alt={`पृष्ठ ${currentPage + 1}`}
                  className="block max-w-full max-h-[70vh] sm:max-h-[75vh] object-contain rounded-lg"
                  style={{ maxWidth: 'min(700px, 90vw)' }}
                  draggable={false}
                />

                {/* Page number badge */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full
                  bg-black/60 backdrop-blur-md text-white text-xs font-bold">
                  पृष्ठ {currentPage + 1} / {totalPages}
                </div>

                {/* Glossy overlay */}
                <div className="absolute inset-0 pointer-events-none rounded-lg"
                  style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 50%, rgba(0,0,0,0.05) 100%)' }} />
              </div>
            </div>
          </div>

          {/* Next button */}
          <button
            onClick={() => goTo('right')}
            disabled={currentPage === totalPages - 1 || !!flipping}
            className="absolute -right-4 sm:-right-14 z-10 w-12 h-12 rounded-full
              bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center
              text-white hover:bg-white/20 disabled:opacity-30 transition-all hover:scale-110"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Bottom: page thumbnails */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 p-4
        bg-white/5 backdrop-blur-xl border-t border-white/10 overflow-x-auto no-scrollbar">
        {pages.map((pg, i) => (
          <button
            key={i}
            onClick={() => { if (!flipping) setCurrentPage(i); }}
            className={`flex-shrink-0 w-12 h-14 rounded overflow-hidden border-2 transition-all hover:scale-110 ${
              i === currentPage ? 'border-brand-red shadow-lg shadow-brand-red/30 scale-110' : 'border-white/20 opacity-60 hover:opacity-100'
            }`}
          >
            <img src={pg} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      {/* Keyboard hint */}
      <div className="absolute bottom-20 right-4 text-white/30 text-xs hidden lg:block">
        ← → कीज वापरा
      </div>
    </div>
  );
}
