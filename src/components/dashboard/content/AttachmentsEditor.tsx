'use client';

import { useRef, useState } from 'react';
import { FilePlus2, FileText, Image as ImageIcon, Trash2 } from 'lucide-react';
import { inputClass } from '@/components/dashboard/content/ListParts';
import { MAX_ATTACHMENTS, type AttachmentDraft } from '@/features/content/types';

const MAX_FILE_MB = 50;
const ALLOWED_EXT = ['pdf', 'png', 'jpg', 'jpeg', 'webp'];
const ALLOWED_MIME = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

const formatSize = (bytes?: number) =>
  !bytes ? '' : bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;

const extOf = (name: string) => name.split('.').pop()?.toLowerCase() ?? '';

/** "ib_physics-answer-key.pdf" → "Ib physics answer key" */
const labelFromName = (name: string) => {
  const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return (base.charAt(0).toUpperCase() + base.slice(1)).slice(0, 80) || 'Additional file';
};

let keySeq = 0;

/**
 * Additional files for a PYQ or mind map: answer sheet, mark scheme, notes…
 * Each has its own label, shown to visitors next to its View / Download.
 */
export default function AttachmentsEditor({
  value,
  onChange,
  suggestions,
  idPrefix,
}: {
  value: AttachmentDraft;
  onChange: (next: AttachmentDraft) => void;
  /** Quick labels, e.g. "Answer sheet", "Mark scheme". */
  suggestions: string[];
  idPrefix: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const total = value.keep.length + value.added.length;
  const full = total >= MAX_ATTACHMENTS;

  const addFiles = (list: FileList | null | undefined) => {
    if (!list?.length) return;
    const room = MAX_ATTACHMENTS - total;
    const accepted: AttachmentDraft['added'] = [];
    const rejected: string[] = [];
    for (const file of Array.from(list)) {
      const okType = ALLOWED_MIME.includes(file.type) || ALLOWED_EXT.includes(extOf(file.name));
      if (!okType) rejected.push(`${file.name} (not a PDF or image)`);
      else if (file.size > MAX_FILE_MB * 1024 * 1024) rejected.push(`${file.name} (over ${MAX_FILE_MB} MB)`);
      else if (accepted.length >= room) rejected.push(`${file.name} (limit of ${MAX_ATTACHMENTS} files)`);
      else accepted.push({ key: `new-${++keySeq}`, file, label: labelFromName(file.name) });
    }
    setError(rejected.length ? `Skipped: ${rejected.join(', ')}` : '');
    if (accepted.length) onChange({ ...value, added: [...value.added, ...accepted] });
  };

  const setKeepLabel = (id: string, label: string) =>
    onChange({ ...value, touched: true, keep: value.keep.map((k) => (k.id === id ? { ...k, label } : k)) });
  const removeKeep = (id: string) =>
    onChange({ ...value, touched: true, keep: value.keep.filter((k) => k.id !== id) });
  const setAddedLabel = (key: string, label: string) =>
    onChange({ ...value, added: value.added.map((a) => (a.key === key ? { ...a, label } : a)) });
  const removeAdded = (key: string) => onChange({ ...value, added: value.added.filter((a) => a.key !== key) });

  const rows = [
    ...value.keep.map((k) => ({
      key: k.id,
      label: k.label,
      name: k.name,
      size: k.size,
      url: k.url,
      isNew: false,
      isImage: /\.(png|jpe?g|webp)$/i.test(k.name),
      setLabel: (l: string) => setKeepLabel(k.id, l),
      remove: () => removeKeep(k.id),
    })),
    ...value.added.map((a) => ({
      key: a.key,
      label: a.label,
      name: a.file.name,
      size: a.file.size,
      url: undefined as string | undefined,
      isNew: true,
      isImage: a.file.type.startsWith('image/'),
      setLabel: (l: string) => setAddedLabel(a.key, l),
      remove: () => removeAdded(a.key),
    })),
  ];

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-gray-900">
            Additional files <span className="font-normal text-gray-400">(optional)</span>
          </h2>
          <p className="text-xs text-gray-500">
            Answer sheet, mark scheme, notes… PDF or image, up to {MAX_FILE_MB} MB each, {MAX_ATTACHMENTS} files max.
            Visitors get them together with the main file.
          </p>
        </div>
        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
          {total}/{MAX_ATTACHMENTS}
        </span>
      </div>

      {rows.length > 0 && (
        <ul className="mb-4 space-y-3">
          {rows.map((row) => {
            const inputId = `${idPrefix}-att-${row.key}`;
            const Icon = row.isImage ? ImageIcon : FileText;
            return (
              <li
                key={row.key}
                className={`rounded-xl border p-3 ${row.isNew ? 'border-indigo-200 bg-indigo-50/60' : 'border-gray-200 bg-gray-50'}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`mt-1 h-6 w-6 shrink-0 ${row.isNew ? 'text-indigo-600' : 'text-gray-400'}`} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <label htmlFor={inputId} className="sr-only">
                        Label for {row.name}
                      </label>
                      <input
                        id={inputId}
                        value={row.label}
                        maxLength={80}
                        list={`${idPrefix}-att-suggestions`}
                        onChange={(e) => row.setLabel(e.target.value)}
                        placeholder="Label shown to visitors, e.g. Answer sheet"
                        className={inputClass}
                      />
                    </div>
                    <p className="truncate text-xs text-gray-500">
                      {row.name}
                      {row.size ? ` · ${formatSize(row.size)}` : ''}
                      {row.isNew ? ' · will upload on save' : ''}
                      {row.url && (
                        <>
                          {' · '}
                          <a href={row.url} target="_blank" rel="noreferrer" className="font-semibold text-indigo-600 hover:underline">
                            Open
                          </a>
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${row.label || row.name}`}
                    onClick={row.remove}
                    className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-white hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <datalist id={`${idPrefix}-att-suggestions`}>
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="application/pdf,.pdf,image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        className="sr-only"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <button
        type="button"
        disabled={full}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!full) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!full) addFiles(e.dataTransfer.files);
        }}
        className={`flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          dragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
        }`}
      >
        <FilePlus2 className="h-7 w-7 text-indigo-600" />
        <span className="text-sm font-semibold text-gray-800">
          {full ? `Limit of ${MAX_ATTACHMENTS} files reached` : 'Add files – select several at once or drag & drop'}
        </span>
        <span className="text-xs text-gray-500">PDF, PNG, JPG or WEBP</span>
      </button>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}
