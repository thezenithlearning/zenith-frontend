'use client';

import { useSyncExternalStore } from 'react';

/**
 * The visitor's "resource pass": returned by the API the first time they fill
 * the lead form, then sent instead of the form for every other free resource
 * (PYQs, mind maps). Kept in localStorage so it survives visits.
 */

const PASS_KEY = 'zenith_resource_pass';
const CHANGE_EVENT = 'zenith-resource-pass';

export interface ResourceFile {
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
}

/** An additional file (answer sheet, mark scheme…) released with the main one. */
export interface ResourceAttachmentFile {
  id: string;
  label: string;
  file: ResourceFile;
}

export interface ResourceAccessResult {
  leadId: string;
  accessToken: string;
  title: string;
  file: ResourceFile;
  /** Missing from servers that predate additional files. */
  attachments?: ResourceAttachmentFile[];
}

/** Body for `POST /<resource>/:id/access`: either lead details or the pass. */
export type ResourceAccessBody =
  | { token: string }
  | { name: string; email: string; phone: string };

export const getResourcePass = (): string | null => {
  try {
    return localStorage.getItem(PASS_KEY);
  } catch {
    return null;
  }
};

export const setResourcePass = (token: string | null): void => {
  try {
    if (token) localStorage.setItem(PASS_KEY, token);
    else localStorage.removeItem(PASS_KEY);
  } catch {
    /* storage unavailable – the visitor will simply be asked again */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

const subscribe = (onChange: () => void) => {
  const onStorage = (e: StorageEvent) => e.key === PASS_KEY && onChange();
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
};

/** True once this browser has unlocked free resources. Re-renders every card when that changes. */
export const useHasResourcePass = (): boolean =>
  useSyncExternalStore(subscribe, () => Boolean(getResourcePass()), () => false);

/** True when the API says the stored pass is no longer valid (expired, or the lead was removed). */
export const isPassRejected = (err: unknown): boolean => {
  const e = err as { status?: unknown; data?: { code?: unknown } } | undefined;
  return e?.status === 403 && e?.data?.code === 'RESOURCE_ACCESS_EXPIRED';
};
