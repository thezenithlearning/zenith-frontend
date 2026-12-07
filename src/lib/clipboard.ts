/**
 * Copies text to the clipboard. Returns true on success.
 *
 * `navigator.clipboard` only exists on secure pages (https:// or localhost).
 * When the dashboard is opened over plain http:// (e.g. a server IP), it is
 * undefined, so this falls back to the older execCommand('copy') method,
 * which works there too.
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof window === 'undefined' || !text) return false;

  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* permission denied or document not focused: try the fallback */
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  // Off-screen but still selectable; fixed so the page doesn't scroll.
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  const previousFocus = document.activeElement as HTMLElement | null;
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }

  textarea.remove();
  previousFocus?.focus?.({ preventScroll: true });
  return copied;
}

/** Same as copyText, but throws when copying fails (for callers that already use try/catch). */
export async function copyTextOrThrow(text: string): Promise<void> {
  if (!(await copyText(text))) throw new Error('Could not copy to the clipboard.');
}

/** Makes a stored file URL absolute ("/uploads/a.png" → "https://site/uploads/a.png"). */
export function absoluteUrl(url: string): string {
  if (typeof window === 'undefined') return url;
  try {
    return new URL(url, window.location.origin).href;
  } catch {
    return url;
  }
}
