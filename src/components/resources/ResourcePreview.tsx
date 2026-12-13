'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Maximize2, Minimize2, ZoomIn, ZoomOut } from 'lucide-react';

const ZOOM_STEPS = [1, 1.5, 2, 3];
/** Widest a PDF page is drawn at 100%, so full screen on a desktop stays readable. */
const MAX_FIT_WIDTH = 1000;
/** Phones refuse or drop very large canvases. */
const MAX_CANVAS_PIXELS = 8_000_000;

interface PreviewDocument {
  pageCount: number;
  /** height / width of the first page: the placeholder size until a page is drawn. */
  ratio: number;
  /** Draws a page at the given pixel width and resolves with its height / width. */
  draw: (index: number, canvas: HTMLCanvasElement, pixelWidth: number, signal: AbortSignal) => Promise<number>;
  destroy: () => void;
}

const fitPixels = (width: number, ratio: number) => Math.min(width, Math.sqrt(MAX_CANVAS_PIXELS / ratio));

const openPdf = async (
  src: string,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
): Promise<PreviewDocument> => {
  // Loaded only when a paper is shown. The legacy build also runs on older phones.
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  signal.throwIfAborted();
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const task = pdfjs.getDocument({ url: src, disableRange: true, isEvalSupported: false });
  task.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
    if (total && !signal.aborted) onProgress(Math.min(100, Math.round((loaded / total) * 100)));
  };
  const destroy = () => void task.destroy();
  signal.addEventListener('abort', destroy, { once: true });

  const pdf = await task.promise;
  const first = (await pdf.getPage(1)).getViewport({ scale: 1 });

  return {
    pageCount: pdf.numPages,
    ratio: first.height / first.width,
    destroy,
    draw: async (index, canvas, pixelWidth, pageSignal) => {
      const page = await pdf.getPage(index + 1);
      pageSignal.throwIfAborted();
      const base = page.getViewport({ scale: 1 });
      const ratio = base.height / base.width;
      const viewport = page.getViewport({ scale: fitPixels(pixelWidth, ratio) / base.width });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const canvasContext = canvas.getContext('2d');
      if (!canvasContext) throw new Error('canvas unavailable');
      const render = page.render({ canvasContext, viewport });
      const cancel = () => render.cancel();
      pageSignal.addEventListener('abort', cancel, { once: true });
      try {
        await render.promise;
      } finally {
        pageSignal.removeEventListener('abort', cancel);
      }
      return ratio;
    },
  };
};

const openImage = async (src: string, signal: AbortSignal): Promise<PreviewDocument> => {
  const res = await fetch(src, { signal });
  if (!res.ok) throw new Error('preview failed');
  const bitmap = await createImageBitmap(await res.blob());
  const ratio = bitmap.height / bitmap.width;
  return {
    pageCount: 1,
    ratio,
    destroy: () => bitmap.close(),
    draw: async (_index, canvas, pixelWidth) => {
      const width = fitPixels(Math.min(pixelWidth, bitmap.width), ratio);
      canvas.width = Math.floor(width);
      canvas.height = Math.floor(width * ratio);
      canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return ratio;
    },
  };
};

/** One page: drawn when it comes near the visible area, released when it leaves. */
function PreviewPage({ doc, index, width, label }: { doc: PreviewDocument; index: number; width: number; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [ratio, setRatio] = useState(doc.ratio);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      root: canvas.closest('[data-preview-scroller]'),
      rootMargin: '100% 0px',
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!near || !canvas) return;
    const controller = new AbortController();
    doc
      .draw(index, canvas, width * Math.min(window.devicePixelRatio || 1, 2), controller.signal)
      .then((actual) => {
        if (controller.signal.aborted) return;
        setRatio(actual);
        setFailed(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      canvas.width = 0; // frees the pixels of pages scrolled away
    };
  }, [doc, index, near, width]);

  return (
    <div className="relative mx-auto bg-white shadow" style={{ width, height: width * ratio }}>
      <canvas ref={canvasRef} role="img" aria-label={label} className="block h-full w-full" />
      {failed && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-slate-500">
          This page could not be shown.
        </p>
      )}
    </div>
  );
}

function Viewer({ src, title, mimeType, onRetry }: PreviewProps & { onRetry: () => void }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PreviewDocument | null>(null);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [available, setAvailable] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let opened: PreviewDocument | null = null;

    (async () => {
      try {
        opened = mimeType?.startsWith('image/')
          ? await openImage(src, signal)
          : await openPdf(src, signal, setProgress);
        if (signal.aborted) opened.destroy();
        else setDoc(opened);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    })();

    return () => {
      controller.abort();
      opened?.destroy();
    };
  }, [src, mimeType]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setAvailable({ width: Math.floor(contentRect.width), height: Math.floor(contentRect.height) }),
    );
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen();
  };

  const isImage = Boolean(mimeType?.startsWith('image/'));
  // Images use the full width, and fit entirely on screen in full screen.
  const widest = !isImage ? MAX_FIT_WIDTH : fullscreen && doc ? available.height / doc.ratio : Infinity;
  const pageWidth = Math.floor(Math.min(available.width, widest) * ZOOM_STEPS[zoom]);
  const button = 'rounded-full p-2 transition-colors hover:bg-white/15 disabled:opacity-40';

  return (
    <div
      ref={frameRef}
      className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-800 ${
        fullscreen ? 'h-full' : isImage && doc ? 'max-h-[80vh]' : 'h-[75vh] min-h-[420px]'
      }`}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 bg-slate-900 px-4 py-1.5 text-white">
        <span className="text-xs font-semibold text-white/80">
          {doc ? `${doc.pageCount} ${doc.pageCount === 1 ? 'page' : 'pages'}` : 'Preview'}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Zoom out"
            disabled={!doc || zoom === 0}
            onClick={() => setZoom((z) => Math.max(0, z - 1))}
            className={button}
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={!doc || zoom === ZOOM_STEPS.length - 1}
            onClick={() => setZoom((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
            className={button}
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          {/* iPhones have no full screen for page elements. */}
          {typeof document !== 'undefined' && document.fullscreenEnabled && (
            <button
              type="button"
              aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
              onClick={toggleFullscreen}
              className={button}
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      <div
        ref={scrollerRef}
        data-preview-scroller
        role="region"
        aria-label={`Preview: ${title}`}
        tabIndex={0}
        className="relative min-h-0 flex-1 select-none overflow-auto"
      >
        {failed ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-sm text-white/80">
            <p>The preview could not be loaded.</p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              Try again
            </button>
          </div>
        ) : !doc ? (
          <div role="status" className="flex h-full flex-col items-center justify-center gap-3 text-sm text-white/70">
            <Loader2 className="h-7 w-7 animate-spin" />
            {progress > 0 ? `Loading… ${progress}%` : 'Loading…'}
          </div>
        ) : (
          available.width > 0 && (
            <div className="w-max min-w-full space-y-3">
              {Array.from({ length: doc.pageCount }, (_, i) => (
                <PreviewPage key={i} doc={doc} index={i} width={pageWidth} label={`${title}, page ${i + 1}`} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

interface PreviewProps {
  /** API address of the read-only preview (not the file's own location). */
  src: string;
  title: string;
  mimeType?: string;
}

/**
 * Read-only view of a PDF or image, shown inside the page. Pages are drawn on
 * canvases, so it works on phones without a PDF viewer.
 */
export default function ResourcePreview(props: PreviewProps) {
  const [attempt, setAttempt] = useState(0);
  return <Viewer key={`${props.src}#${attempt}`} {...props} onRetry={() => setAttempt((a) => a + 1)} />;
}
