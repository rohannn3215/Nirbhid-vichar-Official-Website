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

export function AdSlot({ format = 'fluid', label = 'जाहिरात', className = '', desktopOnly = false }: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  // Lazy-mount: only render inner content when the slot scrolls near the viewport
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

  const sizeClass =
    format === 'leaderboard' ? 'min-h-[90px]' :
    format === 'rectangle' ? 'min-h-[250px]' :
    format === 'sidebar' ? 'min-h-[600px]' :
    format === 'mobile-banner' ? 'min-h-[50px]' :
    'min-h-[120px]';

  return (
    <div
      ref={ref}
      className={`ad-slot ${desktopOnly ? 'hidden lg:block' : ''} ${className}`}
      data-ad-format={format}
    >
      <div className={`ad-slot-inner ${sizeClass} flex flex-col items-center justify-center`}>
        {visible ? (
          <>
            <span className="ad-label">{label}</span>
            <span className="ad-size-hint">{SIZE_HINTS[format]}</span>
          </>
        ) : (
          <span className="ad-label">{label}</span>
        )}
      </div>
    </div>
  );
}
