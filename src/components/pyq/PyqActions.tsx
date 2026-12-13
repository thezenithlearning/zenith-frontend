import Link from 'next/link';
import { Download, Eye, FileText } from 'lucide-react';
import type { IPyq } from '@/features/pyq/api/pyqApi';
import { API_BASE_URL } from '@/services/baseApi';

/** Buttons for a PYQ. Reading and downloading are free, without the lead form. */
export default function PyqActions({
  pyq,
  size = 'md',
  onDetailPage = false,
}: {
  pyq: Pick<IPyq, '_id' | 'slug' | 'attachments'>;
  size?: 'sm' | 'md';
  /** The page already shows the paper and its files, so only Download is offered. */
  onDetailPage?: boolean;
}) {
  const extras = pyq.attachments ?? [];
  const pad = size === 'sm' ? 'px-3.5 py-2 text-xs' : 'px-5 py-3 text-sm';
  // Plain links: the API answers with the file as an attachment, so the browser
  // saves it directly and shows its own progress.
  const downloadUrl = `${API_BASE_URL}/pyqs/${pyq._id}/download`;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {!onDetailPage && (
          <Link
            href={`/pyqs/${pyq.slug}`}
            className={`inline-flex items-center gap-2 rounded-xl border border-[#bb8068] font-bold text-[#bb8068] transition-colors hover:bg-[#E8C6B5]/30 ${pad}`}
          >
            <Eye className="h-4 w-4" /> View
          </Link>
        )}
        <a
          href={downloadUrl}
          rel="nofollow"
          className={`inline-flex items-center gap-2 rounded-xl bg-[#bb8068] font-bold text-white transition-all hover:shadow-md ${pad}`}
        >
          <Download className="h-4 w-4" /> Download PDF
        </a>
      </div>

      {extras.length > 0 &&
        (size === 'sm' ? (
          <p className="mt-2 text-xs text-gray-500">
            <span className="font-semibold text-gray-700">Also includes:</span> {extras.map((e) => e.label).join(', ')}
          </p>
        ) : (
          <div className="mt-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Also included</p>
            <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white">
              {extras.map((extra) => (
                <li key={extra._id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <FileText className="h-5 w-5 shrink-0 text-[#bb8068]" />
                  <span className="min-w-0 flex-1 text-sm font-semibold text-gray-800">{extra.label}</span>
                  <a
                    href={`${downloadUrl}?attachment=${extra._id}`}
                    rel="nofollow"
                    aria-label={`Download ${extra.label}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#bb8068] px-3 py-1.5 text-xs font-bold text-white transition-all hover:shadow-md"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
    </>
  );
}
