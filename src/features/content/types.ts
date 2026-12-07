// Shared types + helpers for the FAQ / PYQ modules.

export type PublishStatus = 'draft' | 'published' | 'scheduled';

export interface CategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ContentStats {
  total: number;
  published: number;
  scheduled: number;
  draft: number;
}

export interface PublishFields {
  status: PublishStatus;
  publishAt?: string | null;
  publishedAt?: string | null;
  /** computed by the API for admin views */
  isLive?: boolean;
  displayStatus?: PublishStatus;
}

export interface ListResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
  stats?: ContentStats;
}

export interface ItemResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/**
 * An additional file on a PYQ or mind map (answer sheet, mark scheme…).
 * Public responses carry only the label and file format/size; the admin API
 * also returns the URL and original name.
 */
export interface ResourceAttachmentMeta {
  _id: string;
  label: string;
  file?: {
    size?: number;
    mimeType?: string;
    extension?: string;
    pages?: number;
    originalName?: string;
    url?: string;
  };
}

/** Admin form state for additional files: existing ones to keep, and new uploads. */
export interface AttachmentDraft {
  keep: { id: string; label: string; name: string; size?: number; url?: string }[];
  added: { key: string; file: File; label: string }[];
  /** True once the admin changed the existing list (renamed/removed), so it is sent. */
  touched: boolean;
}

export const MAX_ATTACHMENTS = 10;

export const draftFromAttachments = (attachments?: ResourceAttachmentMeta[]): AttachmentDraft => ({
  keep: (attachments ?? []).map((a) => ({
    id: a._id,
    label: a.label,
    name: a.file?.originalName ?? a.label,
    size: a.file?.size,
    url: a.file?.url,
  })),
  added: [],
  touched: false,
});

/** Adds the additional-file fields to a PYQ / mind map multipart body. */
export const appendAttachments = (fd: FormData, draft?: AttachmentDraft): void => {
  if (!draft) return;
  if (draft.touched) {
    fd.append('attachmentsKeep', JSON.stringify(draft.keep.map(({ id, label }) => ({ id, label: label.trim() }))));
  }
  if (draft.added.length) {
    draft.added.forEach(({ file }) => fd.append('attachments', file));
    fd.append('attachmentLabels', JSON.stringify(draft.added.map(({ label }) => label.trim())));
  }
};

export interface PublishInput {
  status: PublishStatus;
  /** ISO string, only meaningful when status === 'scheduled' */
  publishAt?: string;
}

/** ISO string → value for <input type="datetime-local"> in the viewer's timezone. */
export const toLocalInput = (iso?: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** <input type="datetime-local"> value → ISO string (undefined when blank/invalid). */
export const fromLocalInput = (value: string): string | undefined => {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
};

export const formatDateTime = (iso?: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDate = (iso?: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

/** Pulls a readable message out of an RTK Query error. */
export const errorMessage = (err: unknown, fallback = 'Something went wrong'): string => {
  const e = err as { data?: { message?: string }; error?: string; message?: string } | undefined;
  return e?.data?.message || e?.message || e?.error || fallback;
};

/**
 * True when the API answered 404 for a whole list. That happens when the server
 * does not have this section yet, so lists treat it as "no data" rather than an error.
 */
export const isNotFoundError = (err: unknown): boolean =>
  (err as { status?: unknown } | undefined)?.status === 404;

export const stripHtml = (html: string): string =>
  html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
