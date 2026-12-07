/**
 * Photo preparation before upload: downsize to 1024 px on the long edge and
 * re-encode as JPEG. Re-encoding drops EXIF, including GPS, so the only
 * metadata we keep is the capture time, read from the picker's `exif` object.
 */
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export const MAX_EDGE = 1024;
export const JPEG_QUALITY = 0.82;

/**
 * Parse an EXIF "YYYY:MM:DD HH:MM:SS" (DateTimeOriginal) into an ISO string,
 * reading the wall time in the device's local zone (EXIF has no zone). An
 * optional `OffsetTimeOriginal` like "+01:00" wins when present.
 */
export const parseExifDate = (value: unknown, offset?: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const m = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(value.trim());
  if (!m) return null;
  const [y, mo, d, h, mi, s] = m.slice(1).map(Number);
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 59) return null;
  if (typeof offset === 'string') {
    const o = /^([+-])(\d{2}):(\d{2})$/.exec(offset.trim());
    if (o) {
      const sign = o[1] === '-' ? -1 : 1;
      const offsetMin = sign * (Number(o[2]) * 60 + Number(o[3]));
      const utc = Date.UTC(y, mo - 1, d, h, mi, s) - offsetMin * 60_000;
      return new Date(utc).toISOString();
    }
  }
  const local = new Date(y, mo - 1, d, h, mi, s);
  if (Number.isNaN(local.getTime())) return null;
  // Reject rolled-over dates like 2026:02:31.
  if (local.getDate() !== d) return null;
  return local.toISOString();
};

/** The capture time from a picker asset's exif object, if it has one. */
export const exifTakenAt = (exif: Record<string, unknown> | undefined): string | null => {
  if (!exif) return null;
  const nested = exif['{Exif}'];
  const bag =
    typeof nested === 'object' && nested !== null ? (nested as Record<string, unknown>) : exif;
  const value = bag.DateTimeOriginal ?? exif.DateTimeOriginal ?? bag.DateTime ?? exif.DateTime;
  const offset = bag.OffsetTimeOriginal ?? exif.OffsetTimeOriginal;
  return parseExifDate(value, offset);
};

/** Dimensions to fit `w`×`h` inside MAX_EDGE on the long side (never upscales). */
export const fitWithin = (
  w: number,
  h: number,
  max = MAX_EDGE,
): { width: number; height: number } => {
  const long = Math.max(w, h);
  if (long <= max) return { width: w, height: h };
  const f = max / long;
  return { width: Math.round(w * f), height: Math.round(h * f) };
};

export type PreparedPhoto = { uri: string; takenAt: string | null };

export const prepareForUpload = async (
  uri: string,
  exif?: Record<string, unknown>,
): Promise<PreparedPhoto> => {
  const takenAt = exifTakenAt(exif);
  // Decoding with maxWidth/maxHeight keeps huge camera files out of memory;
  // the resize then pins the long edge exactly.
  const context = ImageManipulator.manipulate(uri, {
    maxWidth: MAX_EDGE * 2,
    maxHeight: MAX_EDGE * 2,
  });
  const loaded = await context.renderAsync();
  const size = fitWithin(loaded.width, loaded.height);
  const image = await context.reset().resize(size).renderAsync();
  const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY });
  return { uri: result.uri, takenAt };
};
