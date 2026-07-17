import { useEffect, useRef, useState } from 'react';

type AdFormat = 'leaderboard' | 'rectangle' | 'sidebar' | 'mobile-banner' | 'fluid';

interface AdSlotProps {
  format?: AdFormat;
  label?: string; // Kept for backward compatibility with Layout calls
  className?: string;
  /** Desktop-only slots are hidden on mobile to avoid clutter */
  desktopOnly?: boolean;
}

const HEIGHT_CLASSES: Record<AdFormat, string> = {
  'leaderboard': 'min-h-[90px] h-[90px]',
  'rectangle': 'min-h-[250px] h-[250px]',
  'sidebar': 'min-h-[600px] h-[600px]',
  'mobile-banner': 'min-h-[50px] h-[50px]',
  'fluid': 'min-h-[120px]',
};

export function AdSlot({ format = 'fluid', className = '', desktopOnly = false }: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const [visible, setVisible] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID || 'ca-pub-5531386982807286';

  // Intersection observer for lazy loading to improve LCP/INP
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

  // Initialize adsbygoogle when slot is visible
  useEffect(() => {
    if (visible && !adLoaded && !collapsed) {
      try {
        const adsbygoogle = (window as any).adsbygoogle || [];
        adsbygoogle.push({});
        setAdLoaded(true);
      } catch (err) {
        console.warn('AdSense initialization skipped or blocked:', err);
      }
    }
  }, [visible, adLoaded, collapsed]);

  // Monitor AdSense loading status & handle collapses
  useEffect(() => {
    const insEl = insRef.current;
    if (!insEl) return;

    // MutationObserver to watch data-ad-status attribute added by AdSense
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-ad-status') {
          const status = insEl.getAttribute('data-ad-status');
          if (status === 'unfilled') {
            setCollapsed(true);
          }
        }
      });
    });

    observer.observe(insEl, { attributes: true });

    // Fallback: Collapse slot if ad-blocker blocks script or if load doesn't trigger in 4 seconds
    const timeout = setTimeout(() => {
      const isAdSenseBlocked = !(window as any).adsbygoogle || ((window as any).adsbygoogle && Array.isArray((window as any).adsbygoogle));
      if (!insEl.hasAttribute('data-ad-status') && isAdSenseBlocked) {
        setCollapsed(true);
      }
    }, 4000);

    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [visible]);

  if (collapsed) {
    return null; // Entirely collapse the container and remove from DOM to save page space
  }

  const wrapperHeight = HEIGHT_CLASSES[format];

  return (
    <div
      ref={ref}
      className={`ad-slot relative w-full overflow-hidden my-4 mx-auto transition-all duration-300 ${
        desktopOnly ? 'hidden lg:block' : ''
      } ${className}`}
      data-ad-format={format}
      style={{ contentVisibility: 'auto' }}
    >
      <div className={`ad-slot-inner ${wrapperHeight} w-full flex items-center justify-center bg-transparent`}>
        {visible && (
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{ display: 'block', width: '100%', height: '100%' }}
            data-ad-client={clientId}
            data-ad-format={format === 'fluid' ? 'fluid' : 'auto'}
            data-full-width-responsive="true"
          />
        )}
      </div>
    </div>
  );
}
