import { useEffect, useState, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, Share2, Globe, Phone, MessageSquare, MapPin, ExternalLink, ZoomIn, X } from 'lucide-react';
import { navigate } from '../lib/router';
import { useDocumentMetadata } from '../hooks/useDocumentMetadata';

import { supabase } from '../lib/supabase';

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
    businessName: 'राम कोल्ड ड्रिंक्स अँड एजन्सी',
    category: 'Drinks & Beverages',
    logo: '🥤',
    poster: '/images/Ad1.jpeg',
    tagline: 'थंडावा, ताजेपणा आणि विश्वासाचे नाव...',
    description: 'तुमच्या प्रत्येक क्षणाला आमच्यासोबत खास बनवा! कोका-कोला, पेपर बोट, ऑक्सीकूल (Oxycool) मिनरल वॉटर आणि सर्व प्रकारचे कोल्ड ड्रिंक्सचे अधिकृत विक्रेते व सप्लायर्स.',
    website: '#',
    phone: '+919689601111',
    whatsapp: '919689601111',
    maps: 'https://maps.google.com/?q=Ram+Complex,+Bus+Stand+Road,+Shirpur',
    priority: 1,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-2',
    businessName: 'नवकार ऑटो',
    category: 'Automobiles & Showroom',
    logo: '🏍️',
    poster: '/images/Ad2.jpeg',
    tagline: 'Shine का वही भरोसा अब 100cc में.',
    description: 'दमदार मायलेज, शानदार स्टाईल, मजेदार कम्फर्ट आणि किफायती दाम. होंडा शाईन (Honda Shine) व सर्व होंडा दुचाकींच्या बुकिंगसाठी आजच संपर्क करा.',
    website: '#',
    phone: '+919420282258',
    whatsapp: '919420282258',
    maps: 'https://maps.google.com/?q=Navkar+Auto,+Holnantha',
    priority: 2,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-3',
    businessName: 'श्रीराम टेंट सप्लायर्स',
    category: 'Event & Pandal Services',
    logo: '🎪',
    poster: '/images/Ad3.jpeg',
    tagline: 'आमच्याकडे सिलिंग, पर्दे, कनाती, फायबर व फेब्रिकेशन स्टेज गेट... सर्व साहित्य मिळेल.',
    description: 'दिपक राजपूत यांच्याकडून मंडप व सर्व कार्यक्रमांसाठी लागणारे साहित्य योग्य दरात व हव्या त्या डिझाईनमध्ये तयार करून दिले जाईल.',
    website: '#',
    phone: '+918605277994',
    whatsapp: '918605277994',
    maps: 'https://maps.google.com/?q=Swaraj+Tractor+Showroom,+Shirpur+Phata,+Amoda',
    priority: 3,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-4',
    businessName: 'श्री सिद्धेश्वर नर्सिंग इन्स्टिट्यूट',
    category: 'Education & Nursing College',
    logo: '🏥',
    poster: '/images/AD4.jpeg',
    tagline: 'Empowering Care, Enriching Lives... GNM प्रवेश सुरू!',
    description: 'महाराष्ट्र राज्य शुश्रुषा व परावैद्यक शिक्षण मंडळ मुंबई मान्यता प्राप्त GNM (General Nursing & Midwifery) कोर्स. 12वी पास (Science/Arts/Commerce) प्रवेश सुरू. DMER College Code: 1256, 16 जयहिंद कॉलनी, देवपूर, धुळे.',
    website: '#',
    phone: '+919921877878',
    whatsapp: '919921877878',
    maps: 'https://maps.google.com/?q=16+Jaihind+Colony,+Devpur,+Dhule',
    priority: 4,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'partner-5',
    businessName: 'नवकार ऑटो (Honda Activa 110)',
    category: 'Automobiles & Showroom',
    logo: '🛵',
    poster: '/images/Ad5.jpeg',
    tagline: 'आजच घ्या तुमची Honda Activa 110 H-Smart वर आकर्षक डिस्काउंट ऑफर!',
    description: 'डाऊन पेमेंट फक्त ₹४,९९९/- पासून आणि EMI फक्त ₹३,३००/- (३६ महिने). H-Smart तंत्रज्ञान, सायलेंट स्टार्ट, उत्तम मायलेज. आपल्या स्वप्नातील Activa घरी घेऊन जा! संपर्क: नवकार ऑटो होंडा शोरूम, होळनांथा, ता. शिरपूर.',
    website: '#',
    phone: '+919420282258',
    whatsapp: '919420282258',
    maps: 'https://maps.google.com/?q=Navkar+Auto,+Holnantha',
    priority: 5,
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z'
  }
];

import { injectJsonLd, generateBreadcrumbSchema } from '../lib/seo';

export function PartnersPage() {
  useDocumentMetadata({
    title: 'Featured Partners',
    description: 'निर्भीड विचार वर स्थानिक उद्योजक व व्यावसायिकांची माहिती व विशेष सवलती पहा.',
    canonicalPath: '#/partners',
  });

  useEffect(() => {
    injectJsonLd(
      'breadcrumb-jsonld',
      generateBreadcrumbSchema([
        { name: 'मुख्यपृष्ठ', url: '/' },
        { name: 'Featured Partners', url: '/#/partners' },
      ])
    );
  }, []);

  const [partners, setPartners] = useState<PartnerBusiness[]>(MOCK_PARTNERS.filter(p => p.isActive));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScrollRef = useRef(false);

  useEffect(() => {
    supabase
      .from('featured_partners')
      .select('*')
      .eq('is_active', true)
      .order('priority', { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          const mapped: PartnerBusiness[] = data.map((d: any) => ({
            id: d.id,
            businessName: d.business_name,
            category: d.category || 'Local Business',
            logo: d.logo || '🏢',
            poster: d.poster,
            tagline: d.tagline || '',
            description: d.description || '',
            website: d.website || '#',
            phone: d.phone || '',
            whatsapp: d.whatsapp || '',
            maps: d.maps || '',
            priority: d.priority || 1,
            isActive: d.is_active,
            createdAt: d.created_at,
          }));
          setPartners(mapped);
        }
      });
  }, []);

  // Listen for Escape key to close lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
                  onClick={() => {
                    if (isActive) {
                      setIsLightboxOpen(true);
                    } else {
                      scrollToIndex(i);
                    }
                  }}
                  className="snap-center flex-shrink-0 relative flex items-center justify-center transition-all duration-500"
                  style={{
                    width: 'min(300px, 65vw)',
                    height: 'min(440px, 55vh)',
                  }}
                >
                  <div className={`w-full h-full relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 ${
                    isActive 
                      ? 'scale-100 opacity-100 border-2 border-brand-red shadow-lg shadow-brand-red/10' 
                      : 'scale-90 opacity-40 hover:opacity-60 border-2 border-transparent'
                  }`}>
                    <img
                      src={partner.poster}
                      alt={partner.businessName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                    
                    {/* Hover Zoom overlay for the active poster */}
                    {isActive && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 text-white">
                        <ZoomIn className="w-8 h-8 text-brand-red drop-shadow-md animate-pulse" />
                        <span className="text-[10px] font-black tracking-wider uppercase bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">View Full Poster</span>
                      </div>
                    )}
                    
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

            {/* View Full Ad Button */}
            <button
              onClick={() => setIsLightboxOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-brand-red hover:bg-brand-red/90 text-white font-bold text-sm transition-all shadow-lg shadow-brand-red/20 active:scale-[0.98]"
            >
              <ZoomIn className="w-4 h-4" />
              संपूर्ण जाहिरात पहा / View Full Ad Poster
            </button>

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

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 select-none animate-fade-in"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Close button in top-right */}
          <button 
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-all hover:scale-105 active:scale-95"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>
          
          {/* Header/Title overlay at the top */}
          <div className="absolute top-4 left-4 z-45 max-w-[calc(100%-100px)]">
            <span className="text-[10px] text-brand-red font-black uppercase tracking-wider block bg-black/40 px-2 py-0.5 rounded-md backdrop-blur-md w-fit">
              {activePartner.category}
            </span>
            <h2 className="text-white font-black text-base md:text-xl drop-shadow-md line-clamp-1">
              {activePartner.businessName}
            </h2>
          </div>

          {/* Full Ad Poster image container */}
          <div 
            className="relative max-w-full max-h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking the image itself
          >
            <img 
              src={activePartner.poster} 
              alt={activePartner.businessName} 
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl border border-white/10"
            />
          </div>

          {/* Footer info/tagline */}
          <div className="absolute bottom-4 left-4 right-4 text-center z-45 pointer-events-none">
            <p className="text-white/80 text-xs md:text-sm font-semibold drop-shadow-md bg-black/40 px-4 py-2 rounded-xl backdrop-blur-md inline-block max-w-lg">
              {activePartner.tagline}
            </p>
          </div>
        </div>
      )}

     </div>
   );
 }
