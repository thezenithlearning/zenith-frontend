'use client';

import { useState } from 'react';
import { Download, Eye, Loader2, Lock } from 'lucide-react';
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
  type ResourceFile,
} from '@/lib/resourceAccess';

type Action = 'view' | 'download';

/** Unlocked file URLs for this tab, so re-opening the same resource needs no request. */
const cacheKey = (id: string) => `resource-access:${id}`;

const readCached = (id: string): ResourceFile | null => {
  try {
    const raw = sessionStorage.getItem(cacheKey(id));
    return raw ? (JSON.parse(raw) as ResourceFile) : null;
  } catch {
    return null;
  }
};

const writeCached = (id: string, file: ResourceFile) => {
  try {
    sessionStorage.setItem(cacheKey(id), JSON.stringify(file));
  } catch {
    /* ignore */
  }
};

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
  size = 'md',
}: {
  id: string;
  title: string;
  /** Shown on the download button, e.g. "PDF" or "mind map". */
  fileLabel: string;
  fallbackFileName: string;
  requestAccess: (body: ResourceAccessBody) => Promise<ResourceAccessResult>;
  size?: 'sm' | 'md';
}) {
  const hasPass = useHasResourcePass();
  const { show: showThankYou } = useThankYou();
  const [file, setFile] = useState<ResourceFile | null>(null);
  const [pending, setPending] = useState<Action | null>(null);
  const [busy, setBusy] = useState<Action | null>(null);
  const [error, setError] = useState('');

  const show = (f: ResourceFile, tab: Window | null) => {
    if (tab && !tab.closed) {
      tab.opener = null;
      tab.location.replace(f.url);
    } else {
      window.open(f.url, '_blank', 'noopener,noreferrer');
    }
  };

  const download = async (f: ResourceFile) => {
    try {
      const res = await fetch(f.url);
      if (!res.ok) throw new Error('download failed');
      const blob = await res.blob();
      const { saveAs } = await import('file-saver');
      saveAs(blob, f.originalName || fallbackFileName);
    } catch {
      // cross-origin or network problem – let the browser handle it directly
      window.open(f.url, '_blank', 'noopener,noreferrer');
    }
  };

  const perform = async (action: Action, f: ResourceFile, tab: Window | null) => {
    if (action === 'view') show(f, tab);
    else await download(f);
  };

  /** Asks the API for the file; remembers the pass and the file on success. */
  const unlock = async (body: ResourceAccessBody): Promise<ResourceFile> => {
    const result = await requestAccess(body);
    setResourcePass(result.accessToken);
    writeCached(id, result.file);
    setFile(result.file);
    return result.file;
  };

  const onClick = async (action: Action) => {
    setError('');
    const cached = file ?? readCached(id);
    if (cached) {
      setBusy(action);
      await perform(action, cached, null);
      setBusy(null);
      return;
    }

    const token = getResourcePass();
    if (!token) {
      setPending(action); // first resource: ask for the lead details
      return;
    }

    // Already filled the form once: unlock with the pass, no form.
    const tab = action === 'view' ? openPlaceholderTab() : null;
    setBusy(action);
    try {
      const unlocked = await unlock({ token });
      await perform(action, unlocked, tab);
    } catch (err) {
      tab?.close();
      if (isPassRejected(err)) {
        setResourcePass(null);
        setPending(action);
      } else {
        setError(errorMessage(err, 'Could not open this file. Please try again.'));
      }
    } finally {
      setBusy(null);
    }
  };

  const submitLead = async (values: LeadValues) => {
    const action = pending;
    const tab = action === 'view' ? openPlaceholderTab() : null;
    try {
      const unlocked = await unlock(values);
      setPending(null);
      showThankYou({ name: values.name });
      if (action) await perform(action, unlocked, tab);
    } catch (err) {
      tab?.close();
      throw new Error(errorMessage(err, 'Could not unlock this file. Please try again.'));
    }
  };

  const pad = size === 'sm' ? 'px-3.5 py-2 text-xs' : 'px-5 py-3 text-sm';
  const unlocked = Boolean(file) || hasPass;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => onClick('view')}
          className={`inline-flex items-center gap-2 rounded-xl border border-[#2147a8] font-bold text-[#2147a8] transition-colors hover:bg-blue-50 disabled:opacity-60 ${pad}`}
        >
          {busy === 'view' ? <Loader2 className="h-4 w-4 animate-spin" /> : unlocked ? <Eye className="h-4 w-4" /> : <Lock className="h-4 w-4" />} View
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => onClick('download')}
          className={`inline-flex items-center gap-2 rounded-xl bg-[#2147a8] font-bold text-white transition-all hover:bg-[#1b3b8c] hover:shadow-md disabled:opacity-60 ${pad}`}
        >
          {busy === 'download' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download {fileLabel}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}

      <LeadCaptureModal
        open={pending !== null}
        onClose={() => setPending(null)}
        title="Unlock all free resources"
        subtitle={`Fill this once to ${pending === 'download' ? 'download' : 'view'} “${title}” and get instant access to every PYQ and mind map.`}
        cta={pending === 'download' ? 'Unlock & download' : 'Unlock & view'}
        onSubmit={submitLead}
      />
    </>
  );
}
