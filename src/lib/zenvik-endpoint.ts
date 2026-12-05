/** Public hosting origin only; never a private key. Android/static builds call the hosted API. */
export function zenvikCloudOrigin(): string {
  const configured = String(import.meta.env['VITE_ZENVIK_API_URL'] ?? '').trim();
  if (configured) {
    const url = new URL(configured);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) throw new Error('Use a secure Cloud origin');
    return url.origin;
  }
  if (window.location.hostname.endsWith('.github.io') || window.location.hostname === 'appassets.androidplatform.net' || window.location.protocol === 'capacitor:') return 'https://fazle-rabbi.lovable.app';
  return window.location.origin;
}