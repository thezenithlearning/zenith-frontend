'use client';

import ResourceActions, { type ResourceExtra } from '@/components/resources/ResourceActions';
import { useRequestMindMapAccessMutation } from '@/features/mindMap/api/mindMapApi';

/** View / download buttons for a mind map, behind the shared lead form gate. */
export default function MindMapActions({
  mindMap,
  size = 'md',
}: {
  mindMap: { _id: string; title: string; file?: { extension?: string }; attachments?: ResourceExtra[] };
  size?: 'sm' | 'md';
}) {
  const [requestAccess] = useRequestMindMapAccessMutation();
  const ext = mindMap.file?.extension ? `.${mindMap.file.extension}` : '';
  return (
    <ResourceActions
      id={mindMap._id}
      title={mindMap.title}
      fileLabel=""
      fallbackFileName={`${mindMap.title}${ext}`}
      requestAccess={async (body) => (await requestAccess({ id: mindMap._id, ...body }).unwrap()).data}
      extras={mindMap.attachments}
      size={size}
    />
  );
}

/** "Image · 1.2 MB" / "PDF · 2 pages · 800 KB" */
export const describeMindMapFile = (file?: { mimeType?: string; size?: number; pages?: number }) => {
  if (!file) return '';
  const kind = file.mimeType === 'application/pdf' ? 'PDF' : 'Image';
  const size = !file.size ? '' : file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.round(file.size / 1024)} KB`;
  return [kind, file.pages ? `${file.pages} pages` : '', size].filter(Boolean).join(' · ');
};
