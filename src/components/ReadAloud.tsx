import { useEffect, useState, useRef } from 'react';
import { Volume2, Pause, Play, Square } from 'lucide-react';

interface ReadAloudProps {
  text: string;
  className?: string;
}

export function ReadAloud({ text, className = '' }: ReadAloudProps) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [chunks, setChunks] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chunksRef = useRef<string[]>([]);
  const currentIdxRef = useRef(0);

  useEffect(() => {
    chunksRef.current = chunks;
  }, [chunks]);

  useEffect(() => {
    currentIdxRef.current = currentIdx;
  }, [currentIdx]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const cleanSpeechText = (rawText: string): string => {
    return rawText
      .replace(/<[^>]*>/g, '') // Strip HTML tags
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2100}-\u{27FF}]/gu, '') // Strip emojis & warning symbols
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const chunkText = (rawText: string): string[] => {
    const clean = cleanSpeechText(rawText);
    
    // Split by sentence delimiters like ।, |, ., ?, !
    const sentences = clean.split(/(?<=[।|.!?;])/g);
    const result: string[] = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      const trimmed = sentence.trim();
      if (!trimmed) continue;

      if (trimmed.length > 150) {
        // If a single sentence is too long, split by comma
        const clauses = trimmed.split(/(?<=[,，])/g);
        for (const clause of clauses) {
          const clauseTrimmed = clause.trim();
          if (!clauseTrimmed) continue;

          if (currentChunk.length + clauseTrimmed.length + 1 > 150) {
            if (currentChunk) result.push(currentChunk);
            currentChunk = clauseTrimmed;
          } else {
            currentChunk = currentChunk ? `${currentChunk} ${clauseTrimmed}` : clauseTrimmed;
          }
        }
      } else {
        if (currentChunk.length + trimmed.length + 1 > 150) {
          if (currentChunk) result.push(currentChunk);
          currentChunk = trimmed;
        } else {
          currentChunk = currentChunk ? `${currentChunk} ${trimmed}` : trimmed;
        }
      }
    }

    if (currentChunk) result.push(currentChunk);
    return result;
  };

  const playChunk = (index: number) => {
    const activeChunks = chunksRef.current;
    if (index >= activeChunks.length) {
      setSpeaking(false);
      setPaused(false);
      setProgress(0);
      setCurrentIdx(0);
      return;
    }

    setCurrentIdx(index);
    setProgress(Math.round((index / activeChunks.length) * 100));

    const chunk = activeChunks[index];
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=mr&client=tw-ob&q=${encodeURIComponent(chunk)}`;

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onended = () => {
      playChunk(currentIdxRef.current + 1);
    };

    audio.onerror = () => {
      // Skip error chunks
      playChunk(currentIdxRef.current + 1);
    };

    audio.play().catch(() => {
      setSpeaking(false);
      setPaused(false);
    });
  };

  const speak = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    const newChunks = chunkText(text);
    if (newChunks.length === 0) return;

    setChunks(newChunks);
    chunksRef.current = newChunks;
    
    setSpeaking(true);
    setPaused(false);
    
    playChunk(0);
  };

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setPaused(true);
    }
  };

  const resume = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
      setPaused(false);
    }
  };

  const stop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeaking(false);
    setPaused(false);
    setProgress(0);
    setCurrentIdx(0);
  };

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
              {[1, 2, 3, 4].map(i => (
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
