'use client';

import Link from 'next/link';
import { ArrowLeft, Loader2, Network } from 'lucide-react';
import { describeMindMapFile } from './describeMindMapFile';
import ResourceActions from '@/components/resources/ResourceActions';
import ResourceFiles from '@/components/resources/ResourceFiles';
import ContentPreview from '@/components/editor/ContentPreview';
import { EmptyState } from '@/components/public/PublicParts';
import { useGetMindMapBySlugQuery } from '@/features/mindMap/api/mindMapApi';
import { formatDate } from '@/features/content/types';

export default function MindMapDetail({ slug }: { slug: string }) {
  const { data, isLoading, isError } = useGetMindMapBySlugQuery(slug);
  const mindMap = data?.data;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#bb8068]" />
      </div>
    );
  }

  if (isError || !mindMap) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <EmptyState title="Mind map not found" text="This mind map may have been removed or is not published yet." />
        <div className="mt-6 text-center">
          <Link href="/mind-maps" className="font-semibold text-[#bb8068] hover:underline">
            Browse all mind maps
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="bg-slate-50 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/mind-maps" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#bb8068]">
          <ArrowLeft className="h-4 w-4" /> All mind maps
        </Link>

        <article className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-blue-900/5">
          <div className="flex items-start gap-4 bg-[#bb8068] px-6 py-8 text-white sm:px-10">
            <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 sm:flex">
              <Network className="h-7 w-7 text-white" />
            </span>
            <div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-white/10 px-3 py-1 text-white">{mindMap.category?.name}</span>
                {mindMap.topic && <span className="rounded-full bg-white/10 px-3 py-1">{mindMap.topic}</span>}
              </div>
              <h1 className="mt-3 text-2xl font-black leading-tight sm:text-3xl">{mindMap.title}</h1>
              {mindMap.publishedAt && <p className="mt-2 text-xs text-blue-50/60">Added {formatDate(mindMap.publishedAt)}</p>}
            </div>
          </div>

          <div className="space-y-6 px-6 py-7 sm:px-10">
            <ResourceFiles key={mindMap._id} section="mind-maps" resource={mindMap} mainLabel="Mind map" mainMimeType={mindMap.file?.mimeType} />
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="mb-1 text-sm font-semibold text-slate-700">Want to keep it? Download it for free.</p>
              <p className="mb-3 text-xs text-slate-500">{describeMindMapFile(mindMap.file)}</p>
              <ResourceActions section="mind-maps" resource={mindMap} downloadLabel="Download" onDetailPage />
            </div>
            {mindMap.description && <ContentPreview html={mindMap.description} className="text-sm leading-relaxed text-slate-600" />}
          </div>
        </article>
      </div>
    </main>
  );
}
