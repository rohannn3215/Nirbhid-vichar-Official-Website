import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, ChevronRight } from 'lucide-react';
import { navigate } from '../lib/router';
import { supabase } from '../lib/supabase';

// Data interface
export interface PartnerBusiness {
  id: string;
  businessName: string;
  category: string;
  logo: string; // URL or emoji icon
  poster: string; // Image URL (16:9)
  tagline: string;
  description: string;
  website: string;
  phone: string;
  whatsapp: string;
  maps: string;
  priority: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  clickCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

// Mock premium local businesses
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
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    clickCount: 142,
    viewCount: 3200,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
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
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    clickCount: 98,
    viewCount: 2800,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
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
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    clickCount: 154,
    viewCount: 4100,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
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
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    clickCount: 110,
    viewCount: 2900,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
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
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    clickCount: 165,
    viewCount: 3500,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
  }
];

export function TrustedPartners() {
  const [partners, setPartners] = useState<PartnerBusiness[]>(MOCK_PARTNERS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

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
            startDate: d.start_date || '',
            endDate: d.end_date || '',
            isActive: d.is_active,
            clickCount: d.click_count || 0,
            viewCount: d.view_count || 0,
            createdAt: d.created_at,
            updatedAt: d.updated_at,
          }));
          setPartners(mapped);
        }
      });
  }, []);

  // Filter only active partners and sort by priority
  const activePartners = partners.filter(p => p.isActive).sort((a, b) => a.priority - b.priority);

  // Auto rotation effect: rotates every 3 seconds
  useEffect(() => {
    if (isHovered) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setCurrentIndex(prevIndex => (prevIndex + 1) % activePartners.length);
    }, 3000); // 3 seconds rotation

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isHovered, activePartners.length]);

  const currentPartner = activePartners[currentIndex];

  const handleCardClick = () => {
    // Navigate to featured partners page gallery view
    navigate(`#/partners?id=${currentPartner.id}`);
  };

  // Preload next image to ensure fluid crossfade and no layout shift
  useEffect(() => {
    const nextIndex = (currentIndex + 1) % activePartners.length;
    const img = new Image();
    img.src = activePartners[nextIndex].poster;
  }, [currentIndex, activePartners]);

  if (activePartners.length === 0) return null;

  return (
    <div 
      className="w-full relative mt-8 pt-8 border-t-2 border-gray-100 dark:border-white/5 animate-fade-in"
      style={{ marginTop: '32px' }} // Google AdSense safe distance
    >
      {/* Header section */}
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-0.5">
          <h3 className="font-black text-gray-900 dark:text-white text-base flex items-center gap-1.5 leading-snug">
            <Award className="w-5 h-5 text-brand-red animate-pulse" />
            Trusted Local Partners
          </h3>
          <p className="text-gray-400 dark:text-gray-500 text-xs font-semibold">Supporting Local Businesses</p>
        </div>
        <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-gray-100 dark:bg-white/10 text-gray-400 dark:text-gray-500 border border-gray-200/50 dark:border-white/5">
          Sponsored
        </span>
      </div>

      {/* Rotator Card with Glassmorphism */}
      <motion.div
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        onClick={handleCardClick}
        whileHover={{ y: -4 }}
        className="relative overflow-hidden cursor-pointer w-full aspect-[4/5] rounded-[24px] border border-white/40 dark:border-white/10 shadow-xl shadow-black/5 flex flex-col justify-end bg-gradient-to-b from-white/10 to-white/5 dark:from-white/5 dark:to-white/2 backdrop-blur-xl group"
        style={{
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
        aria-label={`Partner showcase: ${currentPartner.businessName}. Press enter to open gallery.`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
      >
        {/* Glass glare overlay */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none z-10 rounded-[24px]" />
        
        {/* Poster image background */}
        <div className="absolute inset-0 w-full h-full overflow-hidden rounded-[24px]">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentPartner.id}
              src={currentPartner.poster}
              alt=""
              loading="lazy"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: isHovered ? 1.03 : 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              className="w-full h-full object-cover object-center"
            />
          </AnimatePresence>
          {/* Elegant vignette overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/10 z-2" />
        </div>

        {/* Card details */}
        <div className="p-5 space-y-3 z-10 text-white select-none">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-base border border-white/20">
              {currentPartner.logo}
            </div>
            <div>
              <span className="text-[10px] text-brand-red font-black uppercase tracking-wider block leading-none">
                {currentPartner.category}
              </span>
              <h4 className="font-bold text-sm text-white line-clamp-1 leading-snug">
                {currentPartner.businessName}
              </h4>
            </div>
          </div>

          <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
            {currentPartner.tagline}
          </p>

          <div className="flex items-center justify-between pt-1">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-xs font-bold text-white transition-colors"
            >
              Know More
            </motion.button>
            
            {/* Sponsored watermark inside card */}
            <span className="text-[9px] text-white/40 tracking-wider">SPONSORED PARTNER</span>
          </div>

          {/* Pagination dots indicator */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {activePartners.map((_, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(index);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === currentIndex 
                    ? 'w-4 bg-brand-red' 
                    : 'w-1.5 bg-white/40 hover:bg-white/60'
                }`}
                aria-label={`Show partner ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Explore all link */}
      <div className="mt-3 text-right">
        <button 
          onClick={() => navigate('#/partners')}
          className="text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-brand-red dark:hover:text-brand-red transition-colors inline-flex items-center gap-1 group"
        >
          Explore All Partners
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
