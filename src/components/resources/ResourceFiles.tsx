'use client';

import { useState } from 'react';
import { API_BASE_URL } from '@/services/baseApi';
import type { FreeResource, ResourceSection } from './ResourceActions';
import ResourcePreview from './ResourcePreview';

/** A resource and its additional files, readable on the page. */
export default function ResourceFiles({
  section,
  resource,
  mainLabel,
  mainMimeType,
}: {
  section: ResourceSection;
  resource: FreeResource;
  /** Tab name of the main file, shown when there are additional files. */
  mainLabel: string;
  mainMimeType?: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const extras = resource.attachments ?? [];
  const extra = extras.find((a) => a._id === selected);
  const base = `${API_BASE_URL}/${section}/${resource._id}/preview`;

  const tab = (id: string | null, label: string) => {
    const active = (extra?._id ?? null) === id;
    return (
      <button
        key={id ?? 'main'}
        type="button"
        aria-pressed={active}
        onClick={() => setSelected(id)}
        className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
          active ? 'bg-[#bb8068] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div>
      {extras.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {tab(null, mainLabel)}
          {extras.map((a) => tab(a._id, a.label))}
        </div>
      )}
      <ResourcePreview
        src={extra ? `${base}?attachment=${extra._id}` : base}
        title={extra ? `${resource.title} – ${extra.label}` : resource.title}
        mimeType={extra ? extra.file?.mimeType : mainMimeType}
      />
    </div>
  );
}
