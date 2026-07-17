import { useEffect, useRef, useState } from 'react';

type AdFormat = 'leaderboard' | 'rectangle' | 'sidebar' | 'mobile-banner' | 'fluid';

interface AdSlotProps {
  format?: AdFormat;
  label?: string;
  className?: string;
  /** Desktop-only slots are hidden on mobile to avoid clutter */
  desktopOnly?: boolean;
}

const SIZE_HINTS: Record<AdFormat, string> = {
  'leaderboard': '728 × 90',
  'rectangle': '300 × 250',
  'sidebar': '300 × 600',
  'mobile-banner': '320 × 50',
  'fluid': 'Responsive',
};

const HEIGHT_CLASSES: Record<AdFormat, string> = {
  'leaderboard': 'min-h-[90px] h-[90px]',
  'rectangle': 'min-h-[250px] h-[250px]',
  'sidebar': 'min-h-[600px] h-[600px]',
  'mobile-banner': 'min-h-[50px] h-[50px]',
  'fluid': 'min-h-[120px]',
};

export function AdSlot({ format = 'fluid', label = 'जाहिरात', className = '', desktopOnly = false }: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);

  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID || 'ca-pub-XXXXXXXXXXXXXXXX';
  const isDemo = clientId.includes('XXXXXXXXXXXXXXXX') || clientId.includes('ca-pub-XXX') || import.meta.env.DEV;

  // Intersection observer for lazy loading to improve Core Web Vitals (LCP/INP)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initialize adsbygoogle when slot is visible and not in demo mode
  useEffect(() => {
    if (visible && !isDemo && !adLoaded) {
      try {
        const adsbygoogle = (window as any).adsbygoogle || [];
        adsbygoogle.push({});
        setAdLoaded(true);
      } catch (err) {
        console.warn('AdSense initialization skipped or blocked:', err);
      }
    }
  }, [visible, isDemo, adLoaded]);

  const wrapperHeight = HEIGHT_CLASSES[format];

  return (
    <div
      ref={ref}
      className={`ad-slot relative w-full overflow-hidden my-4 mx-auto rounded-xl transition-all duration-300 ${
        desktopOnly ? 'hidden lg:block' : ''
      } ${className}`}
      data-ad-format={format}
      style={{ contentVisibility: 'auto' }}
    >
      <div
        className={`ad-slot-inner ${wrapperHeight} flex flex-col items-center justify-center border border-dashed border-gray-300 dark:border-gray-800 bg-gray-50/50 dark:bg-white/[0.02] rounded-xl`}
      >
        {isDemo ? (
          // Visual Placeholder for Dev/Demo
          <div className="flex flex-col items-center justify-center p-4 text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand-red dark:text-brand-red/80 px-2 py-0.5 bg-brand-red/10 dark:bg-brand-red/20 rounded-full mb-1">
              {label}
            </span>
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              Google AdSense - {SIZE_HINTS[format]}
            </span>
            <span className="text-[9px] text-gray-400 dark:text-gray-600 mt-1">
              (मसुदा मोड: {clientId})
            </span>
          </div>
        ) : (
          // Real Google AdSense Tag
          visible && (
            <ins
              className="adsbygoogle"
              style={{ display: 'block', width: '100%', height: '100%' }}
              data-ad-client={clientId}
              data-ad-format={format === 'fluid' ? 'fluid' : 'auto'}
              data-full-width-responsive="true"
            />
          )
        )}
      </div>
    </div>
  );
}
