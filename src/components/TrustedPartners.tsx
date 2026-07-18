import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, ChevronRight } from 'lucide-react';
import { navigate } from '../lib/router';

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
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    clickCount: 120,
    viewCount: 3600,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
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
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    clickCount: 88,
    viewCount: 2200,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
  }
];

export function TrustedPartners() {
  const [partners] = useState<PartnerBusiness[]>(MOCK_PARTNERS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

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
