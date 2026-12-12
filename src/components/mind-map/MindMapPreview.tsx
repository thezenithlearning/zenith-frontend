'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { API_BASE_URL } from '@/services/baseApi';

const ZOOM_STEPS = [1, 1.5, 2, 3];

/**
 * Read-only view of a mind map, free for every visitor. The image is drawn on
 * a canvas from the API's resized preview, so the browser offers no "Save
 * image" and the original file stays behind the lead form (Download).
 */
export default function MindMapPreview({
  id,
  title,
  mimeType,
}: {
  id: string;
  title: string;
  mimeType?: string;
}) {
  const isPdf = mimeType === 'application/pdf';
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'unsupported'>('loading');
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let bitmap: ImageBitmap | null = null;
    let objectUrl: string | null = null;

    (async () => {
      try {
        // Phones without a built-in PDF viewer would download the file instead.
        if (isPdf && !navigator.pdfViewerEnabled) {
          setStatus('unsupported');
          return;
        }
        const res = await fetch(`${API_BASE_URL}/mind-maps/${id}/preview`, { signal: controller.signal });
        if (!res.ok) throw new Error('preview failed');
        const blob = await res.blob();

        if (isPdf) {
          objectUrl = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
          setPdfUrl(objectUrl);
        } else {
          bitmap = await createImageBitmap(blob);
          const canvas = canvasRef.current;
          if (!canvas) return;
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          canvas.getContext('2d')?.drawImage(bitmap, 0, 0);
        }
        setStatus('ready');
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
    })();

    return () => {
      controller.abort();
      bitmap?.close();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, isPdf]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen?.();
  };

  const block = (e: React.SyntheticEvent) => e.preventDefault();
  const scale = ZOOM_STEPS[zoom];
  // Fit: the whole width in the page, the whole map on screen in full screen.
  const canvasStyle: React.CSSProperties =
    zoom === 0 && fullscreen
      ? { width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }
      : { width: `${scale * 100}%`, maxWidth: 'none', height: 'auto' };

  if (status === 'unsupported') {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
        This device can&apos;t show PDF mind maps on the page. Open it on a computer to read it, or download it below.
      </div>
    );
  }

  return (
    <div
      ref={frameRef}
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 ${fullscreen ? 'flex flex-col' : ''}`}
    >
      {!isPdf && (
        <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-black/55 p-1 text-white backdrop-blur">
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoom === 0 || status !== 'ready'}
            onClick={() => setZoom((z) => Math.max(0, z - 1))}
            className="rounded-full p-2 transition-colors hover:bg-white/15 disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoom === ZOOM_STEPS.length - 1 || status !== 'ready'}
            onClick={() => setZoom((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
            className="rounded-full p-2 transition-colors hover:bg-white/15 disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          {zoom > 0 && (
            <button
              type="button"
              aria-label="Fit to screen"
              onClick={() => setZoom(0)}
              className="rounded-full p-2 transition-colors hover:bg-white/15"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
            onClick={toggleFullscreen}
            className="rounded-full p-2 transition-colors hover:bg-white/15"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      )}

      {status === 'loading' && (
        <div className="flex min-h-[420px] items-center justify-center text-white/70">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      )}
      {status === 'error' && (
        <div className="flex min-h-[240px] items-center justify-center px-6 text-center text-sm text-white/80">
          The mind map preview could not be loaded. Please refresh the page.
        </div>
      )}

      {isPdf ? (
        pdfUrl && (
          <iframe
            title={title}
            src={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`}
            className={`block w-full bg-white ${fullscreen ? 'flex-1' : 'h-[80vh]'}`}
          />
        )
      ) : (
        <div
          className={`select-none overflow-auto overscroll-contain ${
            fullscreen ? 'flex flex-1 items-center justify-center' : zoom > 0 ? 'max-h-[80vh]' : ''
          } ${status === 'ready' ? '' : 'hidden'}`}
          onContextMenu={block}
          onDragStart={block}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Mind map: ${title}`}
            style={canvasStyle}
            className={`block ${fullscreen && zoom === 0 ? '' : 'mx-auto'}`}
          />
        </div>
      )}
    </div>
  );
}
