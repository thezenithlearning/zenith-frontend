'use client';

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

const THANK_YOU_IMAGE =
  'https://media.thezenithlearning.com/uploads/whatsapp-image-2026-11-28-at-35009-pm-removebg-preview-1--74aca746-9ba9-4450-b1d3-82839b4d71c2.png';

type ThankYouOptions = { name?: string };
type ThankYouContextValue = { show: (options?: ThankYouOptions) => void };

const ThankYouContext = createContext<ThankYouContextValue>({ show: () => undefined });

/** Call `useThankYou().show()` after any lead form is submitted successfully. */
export const useThankYou = () => useContext(ThankYouContext);

export function ThankYouProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ThankYouOptions | null>(null);
  const show = useCallback((next: ThankYouOptions = {}) => setOptions(next), []);
  const value = useMemo(() => ({ show }), [show]);

  return (
    <ThankYouContext.Provider value={value}>
      {children}
      {options && <ThankYouPopup name={options.name} onClose={() => setOptions(null)} />}
    </ThankYouContext.Provider>
  );
}

function ThankYouPopup({ name, onClose }: { name?: string; onClose: () => void }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const firstName = name?.trim().split(/\s+/)[0];

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    // Lock page scroll, padding for the removed scrollbar so the page doesn't shift sideways.
    const { overflow: previousOverflow, paddingRight: previousPadding } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[95vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white px-6 pb-8 pt-10 text-center shadow-2xl sm:px-10"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X size={18} />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element -- remote CDN image, not in next/image remotePatterns */}
        <img src={THANK_YOU_IMAGE} alt="Thank you from the Zenith Learning team" className="mx-auto h-auto max-h-64 w-auto max-w-full object-contain" />

        <h2 id={titleId} className="font-display mt-6 text-3xl font-medium text-brand-start">
          Thank you{firstName ? `, ${firstName}` : ''}!
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">
          Got it on our radar &ndash; we&rsquo;ll get in touch with you shortly.
        </p>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="mt-7 inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-brand-start px-10 text-sm font-bold text-white transition hover:bg-brand-mid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-mid"
        >
          Close
        </button>
      </div>
    </div>
  );
}
