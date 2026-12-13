'use client';

import { useState } from 'react';
import ResourcePreview from '@/components/resources/ResourcePreview';
import type { IPyq } from '@/features/pyq/api/pyqApi';
import { API_BASE_URL } from '@/services/baseApi';

/** The paper and its additional files, readable on the page without the lead form. */
export default function PyqPreview({ pyq }: { pyq: IPyq }) {
  const [selected, setSelected] = useState<string | null>(null);
  const extras = pyq.attachments ?? [];
  const extra = extras.find((a) => a._id === selected);
  const base = `${API_BASE_URL}/pyqs/${pyq._id}/preview`;

  const tab = (id: string | null, label: string) => {
    const active = (extra?._id ?? null) === id;
    return (
      <button
        key={id ?? 'paper'}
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
          {tab(null, 'Question paper')}
          {extras.map((a) => tab(a._id, a.label))}
        </div>
      )}
      <ResourcePreview
        src={extra ? `${base}?attachment=${extra._id}` : base}
        title={extra ? `${pyq.title} – ${extra.label}` : pyq.title}
        mimeType={extra ? extra.file?.mimeType : 'application/pdf'}
      />
    </div>
  );
}
