import { describe, expect, it, jest } from '@jest/globals';

import { exifTakenAt, fitWithin, parseExifDate } from '../photo';

jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: jest.fn() },
  SaveFormat: { JPEG: 'jpeg', PNG: 'png', WEBP: 'webp' },
}));

describe('parseExifDate', () => {
  it('reads the wall time in the device zone when no offset is given', () => {
    const iso = parseExifDate('2026:12:03 08:40:12');
    expect(iso).toBe(new Date(2026, 11, 3, 8, 40, 12).toISOString());
  });

  it('honours an explicit offset', () => {
    expect(parseExifDate('2026:12:03 08:40:12', '+01:00')).toBe('2026-12-03T07:40:12.000Z');
    expect(parseExifDate('2026:12:03 23:30:00', '-05:00')).toBe('2026-12-04T04:30:00.000Z');
  });

  it('rejects junk and impossible dates', () => {
    expect(parseExifDate(undefined)).toBeNull();
    expect(parseExifDate(42)).toBeNull();
    expect(parseExifDate('')).toBeNull();
    expect(parseExifDate('    :  :     :  :  ')).toBeNull();
    expect(parseExifDate('2026-12-03 08:40:12')).toBeNull();
    expect(parseExifDate('2026:13:03 08:40:12')).toBeNull();
    expect(parseExifDate('2026:02:31 08:40:12')).toBeNull();
    expect(parseExifDate('2026:12:03 25:00:00')).toBeNull();
  });
});

describe('exifTakenAt', () => {
  it('reads DateTimeOriginal from a flat or iOS-style nested exif object', () => {
    const expected = new Date(2026, 11, 3, 8, 40, 12).toISOString();
    expect(exifTakenAt({ DateTimeOriginal: '2026:12:03 08:40:12' })).toBe(expected);
    expect(exifTakenAt({ '{Exif}': { DateTimeOriginal: '2026:12:03 08:40:12' } })).toBe(expected);
    expect(exifTakenAt({ DateTime: '2026:12:03 08:40:12' })).toBe(expected);
    expect(exifTakenAt({})).toBeNull();
    expect(exifTakenAt(undefined)).toBeNull();
  });
});

describe('fitWithin', () => {
  it('caps the long edge at 1024 and never upscales', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 1024, height: 768 });
    expect(fitWithin(3024, 4032)).toEqual({ width: 768, height: 1024 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(1024, 1024)).toEqual({ width: 1024, height: 1024 });
  });
});
