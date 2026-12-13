/** "Image · 1.2 MB" / "PDF · 2 pages · 800 KB" */
export const describeMindMapFile = (file?: { mimeType?: string; size?: number; pages?: number }) => {
  if (!file) return '';
  const kind = file.mimeType === 'application/pdf' ? 'PDF' : 'Image';
  const size = !file.size ? '' : file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.round(file.size / 1024)} KB`;
  return [kind, file.pages ? `${file.pages} pages` : '', size].filter(Boolean).join(' · ');
};
