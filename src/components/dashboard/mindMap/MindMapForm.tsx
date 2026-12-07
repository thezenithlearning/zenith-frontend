'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileText, ImageUp, Loader2, Save, X } from 'lucide-react';
import RichTextEditor from '@/components/dashboard/RichTextEditor';
import PublishPanel, { type PublishState } from '@/components/dashboard/content/PublishPanel';
import CategorySelect from '@/components/dashboard/content/CategorySelect';
import AttachmentsEditor from '@/components/dashboard/content/AttachmentsEditor';
import { inputClass } from '@/components/dashboard/content/ListParts';
import {
  buildMindMapFormData,
  useCreateMindMapMutation,
  useUpdateMindMapMutation,
  type IMindMap,
} from '@/features/mindMap/api/mindMapApi';
import {
  draftFromAttachments,
  errorMessage,
  fromLocalInput,
  toLocalInput,
  type AttachmentDraft,
} from '@/features/content/types';

/** Must match MAX_MIND_MAP_MB in the backend mind map routes. */
const MAX_MB = 25;
const ACCEPTED: Record<string, string[]> = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
};
const ACCEPT_ATTR = [...Object.keys(ACCEPTED), ...Object.values(ACCEPTED).flat()].join(',');

const formatSize = (bytes?: number) =>
  !bytes ? '' : bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;

const isPdf = (mime?: string) => mime === 'application/pdf';

export default function MindMapForm({ mindMap }: { mindMap?: IMindMap }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [createMindMap, { isLoading: creating }] = useCreateMindMapMutation();
  const [updateMindMap, { isLoading: updating }] = useUpdateMindMapMutation();

  const [title, setTitle] = useState(mindMap?.title ?? '');
  const [slug, setSlug] = useState(mindMap?.slug ?? '');
  const [description, setDescription] = useState(mindMap?.description ?? '');
  const [category, setCategory] = useState(mindMap?.category?._id ?? '');
  const [topic, setTopic] = useState(mindMap?.topic ?? '');
  const [keywords, setKeywords] = useState(mindMap?.keywords?.join(', ') ?? '');
  const [seoTitle, setSeoTitle] = useState(mindMap?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(mindMap?.seoDescription ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [attachments, setAttachments] = useState<AttachmentDraft>(() => draftFromAttachments(mindMap?.attachments));
  const [publish, setPublish] = useState<PublishState>({
    status: mindMap?.status ?? 'published',
    publishAt: toLocalInput(mindMap?.publishAt),
  });
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  // Local preview of a newly picked image.
  const preview = useMemo(() => (file && !isPdf(file.type) ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const busy = creating || updating;
  const current = mindMap?.file;

  const pickFile = (picked?: File) => {
    if (!picked) return;
    const ext = picked.name.slice(picked.name.lastIndexOf('.')).toLowerCase();
    if (!ACCEPTED[picked.type]?.includes(ext)) {
      setError('Upload a PNG, JPG, WEBP or PDF file.');
      return;
    }
    if (picked.size > MAX_MB * 1024 * 1024) {
      setError(`The file must be ${MAX_MB} MB or smaller.`);
      return;
    }
    setError('');
    setFile(picked);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) return setError('Enter a title (at least 3 characters).');
    if (!category) return setError('Choose the course category for this mind map.');
    if (!mindMap && !file) return setError('Upload the mind map image or PDF.');
    if ([...attachments.keep, ...attachments.added].some((a) => !a.label.trim())) {
      return setError('Give every additional file a label, e.g. "Notes".');
    }

    const publishAt = fromLocalInput(publish.publishAt);
    if (publish.status === 'scheduled' && !publishAt) {
      return setError('Pick a date and time for scheduled publishing.');
    }

    const values = {
      title: title.trim(),
      slug: slug.trim(),
      description,
      category,
      topic: topic.trim(),
      keywords,
      seoTitle: seoTitle.trim(),
      seoDescription: seoDescription.trim(),
      status: publish.status,
      ...(publish.status === 'scheduled' ? { publishAt } : {}),
    };
    const body = buildMindMapFormData(values, file, attachments);

    try {
      if (mindMap) await updateMindMap({ id: mindMap._id, body }).unwrap();
      else await createMindMap(body).unwrap();
      router.push('/dashboard/mind-maps');
    } catch (err) {
      setError(errorMessage(err, 'Could not save the mind map'));
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/mind-maps"
            aria-label="Back to mind maps"
            className="rounded-xl bg-white p-2 text-gray-600 shadow-sm transition-all hover:text-indigo-600 hover:shadow-md"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{mindMap ? 'Edit mind map' : 'New mind map'}</h1>
            <p className="text-sm text-gray-500">Visitors unlock the file after filling the lead form.</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:from-indigo-700 hover:to-cyan-700 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {publish.status === 'draft'
            ? 'Save draft'
            : publish.status === 'scheduled'
              ? 'Schedule mind map'
              : mindMap
                ? 'Save & publish'
                : 'Publish mind map'}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div>
              <label htmlFor="mindmap-title" className="mb-1.5 block text-sm font-semibold text-gray-700">
                Title
              </label>
              <input
                id="mindmap-title"
                value={title}
                maxLength={200}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. IB Physics – Kinematics Mind Map"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="mindmap-topic" className="mb-1.5 block text-sm font-semibold text-gray-700">
                Topic / chapter <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <input
                id="mindmap-topic"
                value={topic}
                maxLength={150}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Kinematics"
                className={inputClass}
              />
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold text-gray-700">Description</span>
              <RichTextEditor value={description} onChange={setDescription} placeholder="What does this mind map cover?" />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-sm font-bold text-gray-900">Mind map file</h2>
            <p className="mb-4 text-xs text-gray-500">PNG, JPG, WEBP or PDF, up to {MAX_MB} MB.</p>

            <input
              ref={fileRef}
              type="file"
              accept={ACCEPT_ATTR}
              className="sr-only"
              onChange={(e) => {
                pickFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            {file ? (
              <div className="space-y-3">
                {preview && (
                  // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                  <img src={preview} alt="Selected mind map preview" className="max-h-72 w-full rounded-xl border border-gray-200 object-contain" />
                )}
                <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
                  {isPdf(file.type) ? <FileText className="h-8 w-8 shrink-0 text-indigo-600" /> : <ImageUp className="h-8 w-8 shrink-0 text-indigo-600" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatSize(file.size)}
                      {mindMap ? ' · new file will replace the current one' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove selected file"
                    onClick={() => setFile(null)}
                    className="rounded-lg p-1.5 text-gray-500 hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {current && (
                  <div className="mb-3 space-y-3">
                    {current.url && !isPdf(current.mimeType) && (
                      // eslint-disable-next-line @next/next/no-img-element -- admin preview of the stored file
                      <img src={current.url} alt="Current mind map" className="max-h-72 w-full rounded-xl border border-gray-200 object-contain" />
                    )}
                    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
                      {isPdf(current.mimeType) ? <FileText className="h-8 w-8 shrink-0 text-gray-400" /> : <ImageUp className="h-8 w-8 shrink-0 text-gray-400" />}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{current.originalName ?? 'Current file'}</p>
                        <p className="text-xs text-gray-500">{formatSize(current.size)} · current file</p>
                      </div>
                      {current.url && (
                        <a href={current.url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-indigo-600 hover:underline">
                          Open
                        </a>
                      )}
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    pickFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                    dragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
                  }`}
                >
                  <ImageUp className="h-8 w-8 text-indigo-600" />
                  <span className="text-sm font-semibold text-gray-800">
                    {mindMap ? 'Replace file' : 'Click to upload or drag & drop'}
                  </span>
                  <span className="text-xs text-gray-500">PNG, JPG, WEBP or PDF · max {MAX_MB} MB</span>
                </button>
              </>
            )}
          </section>

          <AttachmentsEditor
            idPrefix="mind-map"
            value={attachments}
            onChange={setAttachments}
            suggestions={['Notes', 'Practice sheet', 'Answer sheet', 'Printable version', 'Summary']}
          />

          <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-sm font-bold text-gray-900">SEO</h2>
            <div>
              <label htmlFor="mindmap-seo-title" className="mb-1.5 block text-sm font-semibold text-gray-700">
                SEO title
              </label>
              <input id="mindmap-seo-title" value={seoTitle} maxLength={200} onChange={(e) => setSeoTitle(e.target.value)} className={inputClass} />
              <p className="mt-1 text-xs text-gray-500">{seoTitle.length}/60 recommended</p>
            </div>
            <div>
              <label htmlFor="mindmap-seo-desc" className="mb-1.5 block text-sm font-semibold text-gray-700">
                SEO description
              </label>
              <textarea
                id="mindmap-seo-desc"
                rows={3}
                value={seoDescription}
                maxLength={400}
                onChange={(e) => setSeoDescription(e.target.value)}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-gray-500">{seoDescription.length}/160 recommended</p>
            </div>
            <div>
              <label htmlFor="mindmap-keywords" className="mb-1.5 block text-sm font-semibold text-gray-700">
                Keywords
              </label>
              <input
                id="mindmap-keywords"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="ib physics, kinematics, mind map (comma separated)"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="mindmap-slug" className="mb-1.5 block text-sm font-semibold text-gray-700">
                URL slug <span className="font-normal text-gray-400">(auto-generated if blank)</span>
              </label>
              <input
                id="mindmap-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))}
                placeholder="ib-physics-kinematics-mind-map"
                className={inputClass}
              />
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <PublishPanel value={publish} onChange={setPublish} />
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <label htmlFor="mindmap-category" className="mb-1.5 block text-sm font-semibold text-gray-700">
              Course category
            </label>
            <CategorySelect id="mindmap-category" value={category} onChange={setCategory} />
          </div>
        </aside>
      </div>
    </form>
  );
}
