import { PROFILE } from '@/data/profile';

/**
 * Checks via HEAD request whether the static resume PDF is present and served as application/pdf.
 */
export async function isResumePdfAvailable(): Promise<boolean> {
  try {
    const response = await fetch(PROFILE.resumePath, { method: 'HEAD' });
    if (!response.ok) return false;
    const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
    return contentType.includes('pdf');
  } catch {
    return false;
  }
}

/**
 * Triggers a clean browser download/open for the resume PDF asset.
 */
export function triggerResumeDownload(): void {
  const link = document.createElement('a');
  link.href = PROFILE.resumePath;
  link.download = 'Om_Pandey_Resume.pdf';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
