import type { Metadata } from 'next';
import { Suspense } from 'react';
import MindMapList from '@/components/mind-map/MindMapList';

export const metadata: Metadata = {
  title: 'Revision Mind Maps',
  description:
    'Free topic-wise mind maps for IB, IGCSE, A Level, SAT, AP, JEE and NEET revision, organised by program category.',
  alternates: { canonical: '/mind-maps' },
};

export default function MindMapsPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <MindMapList />
    </Suspense>
  );
}
