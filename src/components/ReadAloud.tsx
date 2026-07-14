import { useEffect, useState } from 'react';
import { Volume2, Pause, Play, Square } from 'lucide-react';

interface ReadAloudProps {
  text: string;
  className?: string;
}

export function ReadAloud({ text, className = '' }: ReadAloudProps) {
  const [supported] = useState(() => 'speechSynthesis' in window);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);

  const speak = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'hi-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;

    const totalLen = text.length;
    utterance.onboundary = (e) => {
      setProgress(Math.min(100, Math.round((e.charIndex / totalLen) * 100)));
    };
    utterance.onstart = () => { setSpeaking(true); setPaused(false); };
    utterance.onend = () => { setSpeaking(false); setPaused(false); setProgress(0); };
    utterance.onerror = () => { setSpeaking(false); setPaused(false); setProgress(0); };
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setPaused(true);
  };

  const resume = () => {
    window.speechSynthesis.resume();
    setPaused(false);
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
    setProgress(0);
  };

  if (!supported) return null;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {!speaking ? (
        <button
          onClick={speak}
          className="flex items-center gap-2 px-4 py-2 rounded-full
            bg-brand-red/10 dark:bg-brand-red/20
            border border-brand-red/30 text-brand-red
            hover:bg-brand-red hover:text-white
            transition-all text-sm font-semibold group"
          title="बातमी ऐका"
        >
          <Volume2 className="w-4 h-4 group-hover:animate-pulse" />
          <span>बातमी ऐका</span>
        </button>
      ) : (
        <div className="flex items-center gap-2 px-3 py-2 rounded-full
          bg-brand-red/10 dark:bg-brand-red/20 border border-brand-red/30">
          {/* Progress */}
          <div className="relative w-20 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden hidden sm:block">
            <div
              className="absolute inset-y-0 left-0 bg-brand-red rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Sound wave indicator */}
          {!paused && (
            <div className="flex items-end gap-0.5 h-4 w-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex-1 bg-brand-red rounded-full"
                  style={{
                    animation: `soundWave 0.6s ease-in-out infinite`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Pause/Resume */}
          <button
            onClick={paused ? resume : pause}
            className="p-1.5 rounded-full hover:bg-brand-red/20 text-brand-red transition-colors"
            title={paused ? 'सुरू करा' : 'थांबवा'}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>

          {/* Stop */}
          <button
            onClick={stop}
            className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 transition-colors"
            title="बंद करा"
          >
            <Square className="w-3.5 h-3.5" />
          </button>

          <span className="text-xs text-brand-red font-semibold hidden sm:block">
            {paused ? 'थांबलेले' : 'ऐकत आहे...'}
          </span>
        </div>
      )}
    </div>
  );
}
