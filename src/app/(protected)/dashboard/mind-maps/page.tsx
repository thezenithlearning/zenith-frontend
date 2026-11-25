'use client';

import { Network } from 'lucide-react';
import AdminContentList from '@/components/dashboard/content/AdminContentList';
import {
  useBulkDeleteMindMapsMutation,
  useDeleteMindMapMutation,
  useGetAdminMindMapsQuery,
  useUpdateMindMapStatusMutation,
  type IMindMap,
} from '@/features/mindMap/api/mindMapApi';

export default function MindMapsDashboardPage() {
  return (
    <AdminContentList<IMindMap>
      heading="Mind Maps"
      description="Upload revision mind maps (image or PDF). Visitors unlock them via the lead form."
      icon={Network}
      addHref="/dashboard/mind-maps/add"
      addLabel="New mind map"
      itemLabel="Mind map"
      useListQuery={useGetAdminMindMapsQuery}
      useDelete={useDeleteMindMapMutation}
      useBulkDelete={useBulkDeleteMindMapsMutation}
      useStatus={useUpdateMindMapStatusMutation}
      getTitle={(m) => m.title}
      getSubtitle={(m) => [m.topic, m.file?.mimeType === 'application/pdf' ? 'PDF' : 'Image'].filter(Boolean).join(' · ')}
      getEditHref={(m) => `/dashboard/mind-maps/${m._id}`}
      getPublicHref={(m) => `/mind-maps/${m.slug}`}
      getMeta={(m) => <span>{m.accessCount ?? 0} downloads/views</span>}
    />
  );
}
