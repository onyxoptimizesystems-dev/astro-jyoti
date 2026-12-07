/**
 * Picked plan files — pure checks before upload. Allowed content types mirror
 * astro-backend vastu/dto/plan.dto.ts ALLOWED_CONTENT_TYPES.
 */
import type { PlanFileType } from '@/services/api/modules/vastu/types';

/** A file chosen from Files, the photo library or the camera. */
export interface PickedFile {
  uri: string;
  name: string;
  /** MIME type as reported by the picker (may be missing or vague for DXF). */
  type: string | null;
  size: number | null;
}

export const ALLOWED_CONTENT_TYPES: Record<PlanFileType, string[]> = {
  dxf: ['application/dxf', 'image/vnd.dxf', 'application/octet-stream'],
  dwg: ['image/vnd.dwg', 'application/acad', 'application/octet-stream'],
  pdf: ['application/pdf'],
  image: ['image/jpeg', 'image/png'],
};

const EXTENSIONS: Record<PlanFileType, string[]> = {
  dxf: ['dxf'],
  dwg: ['dwg'],
  pdf: ['pdf'],
  image: ['jpg', 'jpeg', 'png'],
};

const BY_EXTENSION: Record<string, string> = {
  dxf: 'application/dxf',
  dwg: 'image/vnd.dwg',
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

export const fileExtension = (name: string): string =>
  name.split('.').pop()?.toLowerCase() ?? '';

/** The content type to send: the picker's when the backend accepts it, else one from the extension. */
export function planContentType(
  fileType: PlanFileType,
  file: PickedFile,
): string | null {
  const reported = file.type?.toLowerCase() ?? '';
  if (ALLOWED_CONTENT_TYPES[fileType].includes(reported)) return reported;
  const fromExt = BY_EXTENSION[fileExtension(file.name)];
  return fromExt && ALLOWED_CONTENT_TYPES[fileType].includes(fromExt)
    ? fromExt
    : null;
}

/** Why this file can't be used for the chosen plan type, or null when it's fine. */
export function planFileProblem(
  fileType: PlanFileType,
  file: PickedFile,
): string | null {
  const extOk = EXTENSIONS[fileType].includes(fileExtension(file.name));
  if (!extOk || !planContentType(fileType, file)) {
    const want = EXTENSIONS[fileType].map(e => `.${e}`).join(', ');
    return `${
      file.name
    } isn't a ${fileType.toUpperCase()} file. Choose a ${want} file.`;
  }
  if (file.size === 0) return `${file.name} is empty.`;
  return null;
}

/** A name the backend accepts (no path separators, at most 255 characters). */
export function safeFileName(name: string): string {
  const clean = name.replace(/[/\\]/g, '_').trim() || 'plan';
  return clean.length > 255 ? clean.slice(clean.length - 255) : clean;
}

/** "1.4 MB" / "820 KB". */
export function formatBytes(bytes: number | null): string {
  if (bytes === null || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
