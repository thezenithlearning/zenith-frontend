'use client';

import ResourceActions, { type ResourceExtra } from '@/components/resources/ResourceActions';
import { useRequestPyqAccessMutation } from '@/features/pyq/api/pyqApi';

/** Buttons for a PYQ: reading it on its page is free, only downloads ask for the lead form. */
export default function PyqActions({
  pyq,
  size = 'md',
  onDetailPage = false,
}: {
  pyq: { _id: string; slug: string; title: string; attachments?: ResourceExtra[] };
  size?: 'sm' | 'md';
  /** The page already shows the paper and its files, so only Download is offered. */
  onDetailPage?: boolean;
}) {
  const [requestAccess] = useRequestPyqAccessMutation();
  return (
    <ResourceActions
      id={pyq._id}
      title={pyq.title}
      fileLabel="PDF"
      fallbackFileName={`${pyq.title}.pdf`}
      requestAccess={async (body) => (await requestAccess({ id: pyq._id, ...body }).unwrap()).data}
      extras={pyq.attachments}
      viewHref={onDetailPage ? undefined : `/pyqs/${pyq.slug}`}
      hideView={onDetailPage}
      hideExtrasView={onDetailPage}
      size={size}
    />
  );
}
