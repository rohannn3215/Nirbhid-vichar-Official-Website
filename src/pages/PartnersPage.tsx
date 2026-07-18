import { useEffect, useState, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, Share2, Globe, Phone, MessageSquare, MapPin, ExternalLink } from 'lucide-react';
import { navigate } from '../lib/router';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

// Partner business interface
interface PartnerBusiness {
  id: string;
  businessName: string;
  category: string;
  logo: string;
  poster: string;
  tagline: string;
  description: string;
  website: string;
  phone: string;
  whatsapp: string;
  maps: string;
  priority: number;
  isActive: boolean;
  createdAt: string;
}

// Same mock data
const MOCK_PARTNERS: PartnerBusiness[] = [
  {
    id: 'partner-1',
    businessName: 'Apex Multispeciality Hospital',
    category: 'Healthcare & Wellness',
    logo: '🏥',
    poster: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80',
    tagline: 'Advanced Care, Close to Home.',
    description: 'Providing world-class medical treatments with highly qualified doctors and state-of-the-art diagnostic services 24/7.',
    website: 'https://example.com/apex-hospital',
    phone: '+919876543210',
    whatsapp: '919876543210',
    maps: 'https://maps.google.com/?q=Apex+Hospital',
    priority: 1,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-2',
    businessName: 'Chanakya Career Academy',
    category: 'Education & Coaching',
    logo: '🎓',
    poster: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
    tagline: 'Empowering Minds, Shaping Futures.',
    description: 'Specialized coaching classes for MPSC, UPSC, banking, and competitive state exams with high success rates and test series.',
    website: 'https://example.com/chanakya-academy',
    phone: '+919876543211',
    whatsapp: '919876543211',
    maps: 'https://maps.google.com/?q=Chanakya+Academy',
    priority: 2,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-3',
    businessName: 'Sayaji Premium Hotel & Banquet',
    category: 'Hotels & Dining',
    logo: '🍽️',
    poster: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    tagline: 'Exquisite Taste, Regal Ambiance.',
    description: 'Fine dining restaurant serving authentic Maharashtrian, North Indian, and Chinese cuisines alongside luxury rooms and banquet halls.',
    website: 'https://example.com/sayaji-hotel',
    phone: '+919876543212',
    whatsapp: '919876543212',
    maps: 'https://maps.google.com/?q=Sayaji+Hotel',
    priority: 3,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-4',
    businessName: 'Vardhaman Jewellers',
    category: 'Jewellery & Luxury',
    logo: '💎',
    poster: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
    tagline: 'Legacy of Trust, Designs of Love.',
    description: 'Crafting fine gold, silver, and diamond ornaments for weddings and special occasions. Serving local families for generations.',
    website: 'https://example.com/vardhaman-jewellers',
    phone: '+919876543213',
    whatsapp: '919876543213',
    maps: 'https://maps.google.com/?q=Vardhaman+Jewellers',
    priority: 4,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-5',
    businessName: 'Shree Balaji Developers',
    category: 'Real Estate & Builders',
    logo: '🏢',
    poster: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80',
    tagline: 'Building Homes, Creating Lifetimes.',
    description: 'Developers of premier residential apartments and commercial landmarks. Delivering excellence in construction quality and timely projects.',
    website: 'https://example.com/balaji-developers',
    phone: '+919876543214',
    whatsapp: '919876543214',
    maps: 'https://maps.google.com/?q=Balaji+Developers',
    priority: 5,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  }
];

export function PartnersPage() {
  useDocumentMetadata(
    'Featured Partners',
    'निर्भीड विचार वर स्थानिक उद्योजक व व्यावसायिकांची माहिती व विशेष सवलती पहा.',
    '#/partners'
  );

  const [partners] = useState<PartnerBusiness[]>(MOCK_PARTNERS.filter(p => p.isActive));
  const [currentIndex, setCurrentIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const query = window.location.hash.split('?')[1] || '';
    const params = new URLSearchParams(query);
    const targetId = params.get('id');
    if (targetId) {
      const idx = partners.findIndex(p => p.id === targetId);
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
  }, [partners]);

  const scrollToIndex = useCallback((idx: number) => {
    const clamped = Math.max(0, Math.min(idx, partners.length - 1));
    setCurrentIndex(clamped);
    const track = trackRef.current;
    if (!track) return;
    const card = track.children[clamped] as HTMLElement;
    if (card) {
      isProgrammaticScrollRef.current = true;
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 500);
    }
  }, [partners.length]);

  const prev = () => scrollToIndex(currentIndex - 1);
  const next = () => scrollToIndex(currentIndex + 1);

  const handleTrackScroll = useCallback(() => {
    if (isProgrammaticScrollRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const dist = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center);
      if (dist < minDist) { minDist = dist; closest = i; }
    });
    if (closest !== currentIndex) setCurrentIndex(closest);
  }, [currentIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener('scroll', handleTrackScroll, { passive: true });
    return () => track.removeEventListener('scroll', handleTrackScroll);
  }, [handleTrackScroll]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentIndex, partners.length]);

  const sharePartner = (partner: PartnerBusiness) => {
    const url = `${window.location.origin}/#/partners?id=${partner.id}`;
    if (navigator.share) {
      navigator.share({ title: partner.businessName, url });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  if (partners.length === 0) return null;

  const activePartner = partners[currentIndex];

  return (
    <div className="fixed inset-0 bg-black z-40 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black z-30 flex-shrink-0">
        <button onClick={() => navigate('#/')} className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-semibold hidden sm:inline">Back to News</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-brand-red rounded-full animate-pulse"></span>
          <h1 className="text-white font-black text-base sm:text-lg">Featured Partners</h1>
        </div>
        <div className="bg-white/10 text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/10">
          {currentIndex + 1} / {partners.length}
        </div>
      </div>

      {/* Main Grid View */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 bg-neutral-950">
        
        {/* Left pane: Scrollable slideshow/carousel selection */}
        <div className="w-full md:w-3/5 flex flex-col justify-center relative overflow-hidden bg-black/60 border-b md:border-b-0 md:border-r border-white/5 py-4 md:py-0">
          
          <button
            onClick={prev} disabled={currentIndex === 0}
            className="absolute left-2 md:left-4 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-25 transition-all flex items-center justify-center border border-white/10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            ref={trackRef}
            className="flex items-center gap-4 overflow-x-auto no-scrollbar px-12 md:px-24 py-4 snap-x snap-mandatory h-full"
          >
            {partners.map((partner, i) => {
              const isActive = i === currentIndex;
              return (
                <div
                  key={partner.id}
                  onClick={() => scrollToIndex(i)}
                  className="snap-center flex-shrink-0 relative flex items-center justify-center transition-all duration-500"
                  style={{
                    width: 'min(300px, 65vw)',
                    height: 'min(440px, 55vh)',
                  }}
                >
                  <div className={`w-full h-full relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 ${
                    isActive 
                      ? 'scale-100 opacity-100 border-2 border-brand-red' 
                      : 'scale-90 opacity-40 hover:opacity-60 border-2 border-transparent'
                  }`}>
                    <img
                      src={partner.poster}
                      alt={partner.businessName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="text-[10px] text-brand-red font-black uppercase tracking-wider block">
                        {partner.category}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base leading-snug line-clamp-1">
                        {partner.businessName}
                      </h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={next} disabled={currentIndex === partners.length - 1}
            className="absolute right-2 md:right-4 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-25 transition-all flex items-center justify-center border border-white/10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Right pane: Business details (Glassmorphic look) */}
        <div className="w-full md:w-2/5 p-6 md:p-10 flex flex-col justify-between overflow-y-auto bg-gradient-to-b from-neutral-900 to-neutral-950 text-white select-none">
          <div className="space-y-6">
            
            {/* Logo and Headings */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl border border-white/15">
                  {activePartner.logo}
                </span>
                <div>
                  <span className="text-xs text-brand-red font-bold uppercase tracking-wider block">
                    {activePartner.category}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                    {activePartner.businessName}
                  </h2>
                </div>
              </div>
              <button 
                onClick={() => sharePartner(activePartner)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white flex-shrink-0"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {/* Tagline & Description */}
            <div className="space-y-3">
              <p className="text-sm font-semibold text-white/90 italic border-l-2 border-brand-red pl-3 leading-relaxed">
                "{activePartner.tagline}"
              </p>
              <p className="text-sm text-gray-300 leading-relaxed">
                {activePartner.description}
              </p>
            </div>

            {/* Contact Details in text */}
            <div className="space-y-4 pt-6 border-t border-white/10 text-sm text-gray-300">
              <span className="text-[10px] font-black tracking-wider text-white/40 uppercase block mb-1">
                Contact Details
              </span>
              <div className="space-y-4">
                {activePartner.phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white flex-shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white/40 text-[10px] uppercase block tracking-wider leading-none mb-1">Phone Call</span>
                      <a href={`tel:${activePartner.phone}`} className="text-white hover:text-brand-red hover:underline font-semibold transition-colors">
                        {activePartner.phone}
                      </a>
                    </div>
                  </div>
                )}
                {activePartner.whatsapp && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 flex-shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white/40 text-[10px] uppercase block tracking-wider leading-none mb-1">WhatsApp</span>
                      <a href={`https://wa.me/${activePartner.whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-white hover:text-green-400 hover:underline font-semibold transition-colors">
                        Send Message
                      </a>
                    </div>
                  </div>
                )}
                {activePartner.maps && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white flex-shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white/40 text-[10px] uppercase block tracking-wider leading-none mb-1">Directions</span>
                      <a href={activePartner.maps} target="_blank" rel="noopener noreferrer" className="text-white hover:text-brand-red hover:underline font-semibold transition-colors">
                        View on Google Maps
                      </a>
                    </div>
                  </div>
                )}
                {activePartner.website && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white flex-shrink-0">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white/40 text-[10px] uppercase block tracking-wider leading-none mb-1">Website</span>
                      <a href={activePartner.website} target="_blank" rel="noopener noreferrer" className="text-white hover:text-brand-red hover:underline font-semibold transition-colors inline-flex items-center gap-1">
                        {activePartner.website.replace(/^https?:\/\/(www\.)?/, '')}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer disclosure */}
          <div className="flex items-center justify-between text-[10px] text-white/35 pt-6 mt-6 border-t border-white/5">
            <span>Sponsored Premium Placement</span>
            <span>ID: {activePartner.id}</span>
          </div>

        </div>
      </div>
    </div>
  );
}
