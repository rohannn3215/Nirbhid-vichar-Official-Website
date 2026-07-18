import { useEffect, useState } from 'react';

interface SplashLoaderProps {
  onComplete: () => void;
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  size: 4 + Math.random() * 8,
  left: 5 + Math.random() * 90,
  delay: Math.random() * 3,
  duration: 2.5 + Math.random() * 2.5,
}));

const ORBS = [
  { w: 320, h: 320, top: -60,  left: -80,  color: 'rgba(232,25,44,0.18)',  blur: 80,  delay: 0 },
  { w: 280, h: 280, top: '40%', right: -60, color: 'rgba(232,25,44,0.12)', blur: 70,  delay: 0.5 },
  { w: 200, h: 200, bottom: 40, left: '30%', color: 'rgba(120,10,20,0.15)', blur: 60, delay: 1 },
];

export function SplashLoader({ onComplete }: SplashLoaderProps) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    // Phase: logo fades in (0.45s) → hold (2.05s) → fade out (0.3s)
    const holdTimer = setTimeout(() => setPhase('out'), 2500);
    const doneTimer = setTimeout(() => onComplete(), 2800);
    return () => { clearTimeout(holdTimer); clearTimeout(doneTimer); };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden select-none
        ${phase === 'out' ? 'splash-fade-out' : ''}`}
      style={{
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a0508 40%, #0a0a0a 100%)',
      }}
    >
      {/* ── Ambient background orbs ── */}
      {ORBS.map((orb, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: orb.w,
            height: orb.h,
            top: orb.top as any,
            left: (orb as any).left as any,
            right: (orb as any).right as any,
            bottom: (orb as any).bottom as any,
            background: orb.color,
            filter: `blur(${orb.blur}px)`,
            animation: `splashPulseRing 3s ease-out ${orb.delay}s infinite`,
          }}
        />
      ))}

      {/* ── Glassmorphic card ── */}
      <div
        className={`relative flex flex-col items-center justify-center rounded-3xl px-10 py-12 gap-6
          ${phase === 'in' || phase === 'hold' ? 'splash-fade-in' : ''}`}
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(232,25,44,0.18)',
          boxShadow: '0 8px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          minWidth: 280,
        }}
      >
        {/* Pulse ring behind logo */}
        <div className="relative flex items-center justify-center">
          <div
            className="absolute rounded-full"
            style={{
              width: 180, height: 180,
              background: 'rgba(232,25,44,0.08)',
              animation: 'splashPulseRing 2s ease-out 0.5s infinite',
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              width: 150, height: 150,
              background: 'rgba(232,25,44,0.06)',
              animation: 'splashPulseRing 2s ease-out 1s infinite',
            }}
          />

          {/* Logo image */}
          <img
            src="/images/logo.png"
            alt="निर्भीड विचार"
            className="splash-logo-glow relative z-10"
            style={{
              width: 160,
              height: 160,
              objectFit: 'contain',
              borderRadius: 24,
            }}
          />
        </div>

        {/* Brand name */}
        <div className="flex flex-col items-center gap-1" style={{ animation: 'splashTextReveal 0.7s 0.6s ease-out both' }}>
          <span
            className="font-black text-white tracking-normal"
            style={{
              fontSize: 22,
              textShadow: '0 2px 20px rgba(232,25,44,0.4)',
              fontFamily: "'Noto Sans Devanagari', 'Tiro Devanagari Marathi', sans-serif",
            }}
          >
            निर्भीड विचार न्यूज
          </span>
          <span
            className="text-xs font-bold tracking-normal text-red-400/80 whitespace-nowrap"
            style={{ fontFamily: "'Noto Sans Devanagari', 'Tiro Devanagari Marathi', sans-serif" }}
          >बातमीला सत्याचा आधार, निर्भीड विचार</span>
        </div>

        {/* Divider shimmer */}
        <div
          className="w-full h-px"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(232,25,44,0.6) 50%, transparent 100%)',
          }}
        />

        {/* Progress bar */}
        <div className="w-full flex flex-col items-center gap-2">
          <div className="relative w-full h-1 bg-white/5 rounded-full overflow-hidden">
            {/* Shimmer track */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(232,25,44,0.15) 50%, transparent 100%)',
                backgroundSize: '400px 100%',
                animation: 'splashShimmer 1.5s linear infinite',
              }}
            />
            {/* Actual progress */}
            <div
              className="splash-progress absolute top-0 left-0 h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #e8192c, #ff4d5e, #e8192c)',
                boxShadow: '0 0 10px rgba(232,25,44,0.7)',
              }}
            />
          </div>

          {/* Bouncing dots */}
          <div className="flex items-center gap-1.5 mt-1">
            {[0, 1, 2].map(i => (
              <span
                key={i}
                className="block rounded-full bg-red-400"
                style={{
                  width: 6, height: 6,
                  animation: `splashDotBounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── Floating particles ── */}
      {PARTICLES.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            bottom: '-10px',
            background: `rgba(232,25,44,${0.3 + Math.random() * 0.4})`,
            boxShadow: '0 0 6px rgba(232,25,44,0.5)',
            animation: `splashParticleFloat ${p.duration}s ease-in ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
