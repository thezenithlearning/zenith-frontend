'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Network, Search } from 'lucide-react';
import { CardSkeletons, CategoryChips, EmptyState, PublicHero, PublicPager } from '@/components/public/PublicParts';
import { describeMindMapFile } from './describeMindMapFile';
import ResourceActions from '@/components/resources/ResourceActions';
import { useGetMindMapsQuery } from '@/features/mindMap/api/mindMapApi';
import { isNotFoundError } from '@/features/content/types';

export default function MindMapList() {
  const router = useRouter();
  const params = useSearchParams();
  const category = params.get('category') ?? '';

  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading, isError, error } = useGetMindMapsQuery({
    page,
    limit: 18,
    ...(category ? { category } : {}),
    ...(debounced ? { search: debounced } : {}),
  });
  const mindMaps = data?.data ?? [];

  const setCategory = (slug: string) => {
    setPage(1);
    router.replace(slug ? `/mind-maps?category=${encodeURIComponent(slug)}` : '/mind-maps', { scroll: false });
  };

  return (
    <main className="bg-slate-50">
      <PublicHero
        eyebrow="Mind maps"
        title="Revision mind maps"
        text="See a whole chapter on one page. Download topic-wise mind maps for quick, visual revision."
      >
        <div className="relative mx-auto max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by topic or title…"
            aria-label="Search mind maps"
            className="w-full rounded-2xl border-0 bg-white py-4 pl-12 pr-4 text-sm text-slate-900 shadow-xl outline-none ring-2 ring-transparent focus:ring-[#e8c6b5]"
          />
        </div>
      </PublicHero>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <CategoryChips value={category} onChange={setCategory} />

        <div className="mt-8">
          {isLoading ? (
            <CardSkeletons />
          ) : isError && !isNotFoundError(error) ? (
            <EmptyState title="Couldn't load mind maps" text="Please refresh the page or try again shortly." />
          ) : mindMaps.length === 0 ? (
            <EmptyState title="No mind maps found" text="Mind maps for this category will be added soon." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {mindMaps.map((m) => (
                <article
                  key={m._id}
                  className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-brand-end">
                      <Network className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{m.category?.name}</span>
                  </div>
                  <h2 className="mt-4 text-lg font-black leading-snug text-slate-900">
                    <Link href={`/mind-maps/${m.slug}`} className="hover:text-[#bb8068]">
                      {m.title}
                    </Link>
                  </h2>
                  {m.topic && <p className="mt-1 text-sm text-slate-500">{m.topic}</p>}
                  <p className="mt-3 text-xs font-medium text-slate-400">{describeMindMapFile(m.file)}</p>
                  <div className="mt-auto pt-5">
                    <ResourceActions section="mind-maps" resource={m} downloadLabel="Download" size="sm" />
                  </div>
                </article>
              ))}
            </div>
          )}
          <PublicPager page={page} totalPages={data?.pagination.totalPages ?? 1} onPage={setPage} />
        </div>
      </section>
    </main>
  );
}
