import { useEffect, useRef, useState } from 'react';

interface FlipDigitProps {
  digit: string;
}

function FlipDigit({ digit }: FlipDigitProps) {
  const [current, setCurrent] = useState(digit);
  const [next, setNext] = useState(digit);
  const [flipping, setFlipping] = useState(false);
  const prevRef = useRef(digit);

  useEffect(() => {
    if (digit !== prevRef.current) {
      setNext(digit);
      setFlipping(true);
      const t = setTimeout(() => {
        setCurrent(digit);
        setFlipping(false);
        prevRef.current = digit;
      }, 300);
      return () => clearTimeout(t);
    }
  }, [digit]);

  return (
    <div className="relative w-10 h-14 sm:w-12 sm:h-16 select-none" style={{ perspective: '200px' }}>
      {/* Static back half */}
      <div className="absolute inset-0 rounded-lg overflow-hidden">
        {/* Top half — shows "next" digit */}
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gray-900 flex items-end justify-center overflow-hidden border-b border-black/60">
          <span className="text-white font-black text-2xl sm:text-3xl leading-none pb-0.5">{next}</span>
        </div>
        {/* Bottom half — shows "current" digit */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gray-800 flex items-start justify-center overflow-hidden">
          <span className="text-white font-black text-2xl sm:text-3xl leading-none pt-0.5">{current}</span>
        </div>
      </div>

      {/* Animated flip panel */}
      {flipping && (
        <div
          className="absolute top-0 left-0 right-0 h-1/2 bg-gray-900 rounded-t-lg overflow-hidden origin-bottom"
          style={{
            animation: 'flipDown 0.3s ease-in forwards',
            backfaceVisibility: 'hidden',
            zIndex: 10,
          }}
        >
          <div className="flex items-end justify-center h-full">
            <span className="text-white font-black text-2xl sm:text-3xl leading-none pb-0.5">{current}</span>
          </div>
        </div>
      )}

      {/* Shine line */}
      <div className="absolute left-0 right-0 top-1/2 h-px bg-black/80 z-20 pointer-events-none" />
      {/* Rounded frame */}
      <div className="absolute inset-0 rounded-lg ring-1 ring-black/50 pointer-events-none" />
    </div>
  );
}

interface FlipCounterProps {
  value: number;
  label?: string;
}

export function FlipCounter({ value, label }: FlipCounterProps) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (value <= 0) return;
    // Animate counting up from value-50 to value
    const start = Math.max(0, value - 30);
    setDisplayed(start);
    let current = start;
    const step = () => {
      current += 1;
      setDisplayed(current);
      if (current < value) {
        setTimeout(step, 30);
      }
    };
    const t = setTimeout(step, 400);
    return () => clearTimeout(t);
  }, [value]);

  const str = String(displayed).padStart(7, '0');
  const digits = str.split('');
  // Group into pairs for visual separation: [X, XX, XX, XX]
  const groups = [digits.slice(0, 1), digits.slice(1, 3), digits.slice(3, 5), digits.slice(5, 7)];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2 sm:gap-3">
        {groups.map((group, gi) => (
          <div key={gi} className="flex items-center gap-1">
            {group.map((d, di) => (
              <FlipDigit key={`${gi}-${di}`} digit={d} />
            ))}
            {gi < groups.length - 1 && (
              <span className="text-gray-600 font-black text-xl mx-0.5 hidden sm:block">·</span>
            )}
          </div>
        ))}
      </div>
      {label && <p className="text-gray-400 text-xs font-semibold tracking-widest uppercase">{label}</p>}
    </div>
  );
}
