'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Download, Eye, FileText, Loader2, Lock } from 'lucide-react';
import LeadCaptureModal, { type LeadValues } from '@/components/public/LeadCaptureModal';
import { useThankYou } from '@/components/lead/ThankYouPopup';
import { errorMessage } from '@/features/content/types';
import {
  getResourcePass,
  isPassRejected,
  setResourcePass,
  useHasResourcePass,
  type ResourceAccessBody,
  type ResourceAccessResult,
  type ResourceAttachmentFile,
  type ResourceFile,
} from '@/lib/resourceAccess';

type Action = 'view' | 'download';
/** 'main' for the resource's own file, otherwise an additional file's id. */
type Target = string;
const MAIN: Target = 'main';

interface Unlocked {
  file: ResourceFile;
  attachments: ResourceAttachmentFile[];
}

/** An additional file as listed publicly: its label, never its location. */
export interface ResourceExtra {
  _id: string;
  label: string;
}

/** Unlocked file URLs for this tab, so re-opening the same resource needs no request. */
const cacheKey = (id: string) => `resource-access-v2:${id}`;

const readCached = (id: string): Unlocked | null => {
  try {
    const raw = sessionStorage.getItem(cacheKey(id));
    return raw ? (JSON.parse(raw) as Unlocked) : null;
  } catch {
    return null;
  }
};

const writeCached = (id: string, bundle: Unlocked) => {
  try {
    sessionStorage.setItem(cacheKey(id), JSON.stringify(bundle));
  } catch {
    /* ignore */
  }
};

const fileFor = (bundle: Unlocked | null, target: Target): ResourceFile | null =>
  !bundle ? null : target === MAIN ? bundle.file : bundle.attachments.find((a) => a.id === target)?.file ?? null;

/**
 * Opens a blank tab synchronously, inside the click, so pop-up blockers allow
 * it; the URL is filled in once the API has released it.
 */
const openPlaceholderTab = (): Window | null => {
  try {
    return window.open('about:blank', '_blank');
  } catch {
    return null;
  }
};

export default function ResourceActions({
  id,
  title,
  fileLabel,
  fallbackFileName,
  requestAccess,
  extras = [],
  viewHref,
  hideView = false,
  hideExtrasView = false,
  size = 'md',
}: {
  id: string;
  title: string;
  /** Shown on the download button, e.g. "PDF" or "mind map". */
  fileLabel: string;
  fallbackFileName: string;
  requestAccess: (body: ResourceAccessBody) => Promise<ResourceAccessResult>;
  /** Additional files (answer sheet, mark scheme…), unlocked together with the main one. */
  extras?: ResourceExtra[];
  /** "View" opens this page instead of the gated file (e.g. a free read-only preview). */
  viewHref?: string;
  /** Leave out "View" for the main file (the page already shows it). */
  hideView?: boolean;
  /** Leave out "View" for the additional files too (the page already shows them). */
  hideExtrasView?: boolean;
  size?: 'sm' | 'md';
}) {
  const hasPass = useHasResourcePass();
  const { show: showThankYou } = useThankYou();
  const [bundle, setBundle] = useState<Unlocked | null>(null);
  const [pending, setPending] = useState<{ action: Action; target: Target } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  const show = (f: ResourceFile, tab: Window | null) => {
    if (tab && !tab.closed) {
      tab.opener = null;
      tab.location.replace(f.url);
    } else {
      window.open(f.url, '_blank', 'noopener,noreferrer');
    }
  };

  const nameFor = (target: Target) => {
    if (target === MAIN) return fallbackFileName;
    const label = extras.find((e) => e._id === target)?.label ?? 'file';
    return `${fallbackFileName.replace(/\.[^.]+$/, '')} - ${label}`;
  };

  const download = async (f: ResourceFile, target: Target) => {
    try {
      const res = await fetch(f.url);
      if (!res.ok) throw new Error('download failed');
      const blob = await res.blob();
      const { saveAs } = await import('file-saver');
      saveAs(blob, f.originalName || nameFor(target));
    } catch {
      // cross-origin or network problem – let the browser handle it directly
      window.open(f.url, '_blank', 'noopener,noreferrer');
    }
  };

  /** Opens or saves the target from an unlocked bundle. */
  const perform = async (action: Action, target: Target, from: Unlocked, tab: Window | null) => {
    const f = fileFor(from, target);
    if (!f) {
      tab?.close();
      setError('This file is no longer available. Please refresh the page.');
      return;
    }
    if (action === 'view') show(f, tab);
    else await download(f, target);
  };

  /** Asks the API for the files; remembers the pass and the files on success. */
  const unlock = async (body: ResourceAccessBody): Promise<Unlocked> => {
    const result = await requestAccess(body);
    setResourcePass(result.accessToken);
    const next = { file: result.file, attachments: result.attachments ?? [] };
    writeCached(id, next);
    setBundle(next);
    return next;
  };

  const onClick = async (action: Action, target: Target) => {
    setError('');
    const busyKey = `${target}:${action}`;
    const cached = bundle ?? readCached(id);
    // A cached bundle may predate a file the admin added since: fetch again then.
    if (cached && fileFor(cached, target)) {
      setBusy(busyKey);
      await perform(action, target, cached, null);
      setBusy(null);
      return;
    }

    const token = getResourcePass();
    if (!token) {
      setPending({ action, target }); // first resource: ask for the lead details
      return;
    }

    // Already filled the form once: unlock with the pass, no form.
    const tab = action === 'view' ? openPlaceholderTab() : null;
    setBusy(busyKey);
    try {
      const unlocked = await unlock({ token });
      await perform(action, target, unlocked, tab);
    } catch (err) {
      tab?.close();
      if (isPassRejected(err)) {
        setResourcePass(null);
        setPending({ action, target });
      } else {
        setError(errorMessage(err, 'Could not open this file. Please try again.'));
      }
    } finally {
      setBusy(null);
    }
  };

  const submitLead = async (values: LeadValues) => {
    const request = pending;
    const tab = request?.action === 'view' ? openPlaceholderTab() : null;
    try {
      const unlocked = await unlock(values);
      setPending(null);
      showThankYou({ name: values.name });
      if (request) await perform(request.action, request.target, unlocked, tab);
    } catch (err) {
      tab?.close();
      throw new Error(errorMessage(err, 'Could not unlock this file. Please try again.'));
    }
  };

  const sm = size === 'sm';
  const pad = sm ? 'px-3.5 py-2 text-xs' : 'px-5 py-3 text-sm';
  const unlocked = Boolean(bundle) || hasPass;
  const anyBusy = busy !== null;
  const spinner = <Loader2 className="h-4 w-4 animate-spin" />;
  const pendingLabel =
    pending && pending.target !== MAIN ? extras.find((e) => e._id === pending.target)?.label : undefined;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {hideView ? null : viewHref ? (
          <Link href={viewHref} className={`inline-flex items-center gap-2 rounded-xl border border-[#bb8068] font-bold text-[#bb8068] transition-colors hover:bg-[#E8C6B5]/30 ${pad}`}>
            <Eye className="h-4 w-4" /> View
          </Link>
        ) : (
          <button
            type="button"
            disabled={anyBusy}
            onClick={() => onClick('view', MAIN)}
            className={`inline-flex items-center gap-2 rounded-xl border border-[#bb8068] font-bold text-[#bb8068] transition-colors hover:bg-[#E8C6B5]/30 disabled:opacity-60 ${pad}`}
          >
            {busy === `${MAIN}:view` ? spinner : unlocked ? <Eye className="h-4 w-4" /> : <Lock className="h-4 w-4" />} View
          </button>
        )}
        <button
          type="button"
          disabled={anyBusy}
          onClick={() => onClick('download', MAIN)}
          className={`inline-flex items-center gap-2 rounded-xl bg-[#bb8068] font-bold text-white transition-all hover:bg-[#bb8068] hover:shadow-md disabled:opacity-60 ${pad}`}
        >
          {busy === `${MAIN}:download` ? spinner : <Download className="h-4 w-4" />} Download {fileLabel}
        </button>
      </div>

      {extras.length > 0 &&
        (sm ? (
          <p className="mt-2 text-xs text-gray-500">
            <span className="font-semibold text-gray-700">Also includes:</span> {extras.map((e) => e.label).join(', ')}
          </p>
        ) : (
          <div className="mt-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Also included</p>
            <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white">
              {extras.map((extra) => (
                <li key={extra._id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <FileText className="h-5 w-5 shrink-0 text-[#bb8068]" />
                  <span className="min-w-0 flex-1 text-sm font-semibold text-gray-800">{extra.label}</span>
                  <div className="flex items-center gap-2">
                    {!hideExtrasView && (
                      <button
                        type="button"
                        disabled={anyBusy}
                        onClick={() => onClick('view', extra._id)}
                        aria-label={`View ${extra.label}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#bb8068] px-3 py-1.5 text-xs font-bold text-[#bb8068] transition-colors hover:bg-[#E8C6B5]/30 disabled:opacity-60"
                      >
                        {busy === `${extra._id}:view` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : unlocked ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                        View
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={anyBusy}
                      onClick={() => onClick('download', extra._id)}
                      aria-label={`Download ${extra.label}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#bb8068] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#bb8068] disabled:opacity-60"
                    >
                      {busy === `${extra._id}:download` ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      Download
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}

      <LeadCaptureModal
        open={pending !== null}
        onClose={() => setPending(null)}
        title="Unlock all free resources"
        subtitle={`Fill this once to ${pending?.action === 'download' ? 'download' : 'view'} “${
          pendingLabel ? `${title} – ${pendingLabel}` : title
        }” and get instant access to every PYQ and mind map.`}
        cta={pending?.action === 'download' ? 'Unlock & download' : 'Unlock & view'}
        onSubmit={submitLead}
      />
    </>
  );
}
