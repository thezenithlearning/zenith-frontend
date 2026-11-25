import type { Metadata } from 'next';
import MindMapDetail from '@/components/mind-map/MindMapDetail';
import { fetchPublic } from '@/lib/serverApi';

interface MindMapMeta {
  title: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
}

const plain = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const mindMap = await fetchPublic<MindMapMeta>(`/mind-maps/slug/${encodeURIComponent(slug)}`);
  if (!mindMap) return { title: 'Mind map', robots: { index: false } };
  return {
    title: mindMap.seoTitle || mindMap.title,
    description: mindMap.seoDescription || plain(mindMap.description) || `Download the ${mindMap.title} mind map.`,
    keywords: mindMap.keywords?.length ? mindMap.keywords : undefined,
    alternates: { canonical: `/mind-maps/${slug}` },
  };
}

export default async function MindMapPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <MindMapDetail slug={slug} />;
}
