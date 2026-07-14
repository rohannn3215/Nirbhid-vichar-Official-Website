import { useState, useEffect, useRef, useCallback } from 'react';

type LoadState = 'idle' | 'loading' | 'ready' | 'error';

interface UsePdfPagesResult {
  pages: string[];
  state: LoadState;
  error: string | null;
}

/**
 * Loads a PDF from a URL and renders each page to a canvas image.
 * Returns an array of data URLs (one per page).
 */
export function usePdfPages(pdfUrl: string | null | undefined): UsePdfPagesResult {
  const [pages, setPages] = useState<string[]>([]);
  const [state, setState] = useState<LoadState>('idle');
  const [error, setError] = useState<string | null>(null);
  const cancelledRef = useRef(false);

  const renderPdf = useCallback(async (url: string) => {
    setState('loading');
    setError(null);
    setPages([]);
    cancelledRef.current = false;

    try {
      const pdfjsLib = await import('pdfjs-dist');
      // Set worker source
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString();

      const loadingTask = pdfjsLib.getDocument({ url });
      const pdf = await loadingTask.promise;
      const totalPages = pdf.numPages;
      const renderedPages: string[] = [];

      for (let i = 1; i <= totalPages; i++) {
        if (cancelledRef.current) return;
        const page = await pdf.getPage(i);
        const scale = 1.5;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context not available');

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        renderedPages.push(canvas.toDataURL('image/jpeg', 0.85));

        // Update pages progressively so user sees progress
        if (!cancelledRef.current) setPages([...renderedPages]);
      }

      if (!cancelledRef.current) {
        setState('ready');
      }
    } catch (err) {
      if (!cancelledRef.current) {
        setError(err instanceof Error ? err.message : 'PDF लोड करताना त्रुटी');
        setState('error');
      }
    }
  }, []);

  useEffect(() => {
    if (!pdfUrl) {
      setState('idle');
      setPages([]);
      return;
    }
    renderPdf(pdfUrl);
    return () => { cancelledRef.current = true; };
  }, [pdfUrl, renderPdf]);

  return { pages, state, error };
}
