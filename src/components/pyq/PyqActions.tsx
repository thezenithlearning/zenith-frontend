'use client';

import ResourceActions, { type ResourceExtra } from '@/components/resources/ResourceActions';
import { useRequestPyqAccessMutation } from '@/features/pyq/api/pyqApi';

/** View / download buttons for a PYQ, behind the shared lead form gate. */
export default function PyqActions({
  pyq,
  size = 'md',
}: {
  pyq: { _id: string; title: string; attachments?: ResourceExtra[] };
  size?: 'sm' | 'md';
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
      size={size}
    />
  );
}
