import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import * as dbModule from '../db';
import type { AiItem, DraftItem, Meal } from '../domain/types';
import { SIGNED_URL_REFRESH_MARGIN_MS, useFood } from '../store';

jest.mock('../db', () => ({
  SIGNED_URL_TTL_S: 3600,
  fetchGoals: jest.fn(),
  fetchMeals: jest.fn(),
  fetchSavedMeals: jest.fn(),
  fetchWater: jest.fn(),
  fetchWrittenDays: jest.fn(),
  upsertWater: jest.fn(),
  upsertTimezone: jest.fn(),
  upsertGoals: jest.fn(),
  insertDraft: jest.fn(),
  confirmMeal: jest.fn(),
  deleteMeal: jest.fn(),
  signedPhotoUrl: jest.fn(),
  currentUserId: jest.fn(),
}));

const mockDb = jest.mocked(dbModule);

const meal = (
  id: string,
  status: Meal['status'] = 'confirmed',
  eatenAt = '2026-12-03T12:00:00Z',
): Meal => ({
  id,
  eaten_at: eatenAt,
  eaten_tz: 'Europe/London',
  meal_type: 'lunch',
  source: 'photo',
  status,
  photo_paths: [],
  note: null,
  created_at: eatenAt,
  updated_at: eatenAt,
  items: [],
});

const draftItem: DraftItem = {
  local_id: 'l1',
  name: 'Eggs',
  portion_desc: null,
  grams: 100,
  kcal: 150,
  protein_g: 13,
  carbs_g: 1,
  fat_g: 10,
  confidence: 'high',
  item_source: 'ai',
  barcode: null,
  ai_original: null,
  scale: 1,
};

describe('food store', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useFood.getState().reset();
    mockDb.upsertTimezone.mockImplementation(async () => undefined);
    mockDb.fetchWater.mockResolvedValue({});
    mockDb.upsertWater.mockResolvedValue(undefined);
  });

  it('load() falls back to default goals and records the timezone', async () => {
    mockDb.fetchGoals.mockResolvedValue(null);
    mockDb.fetchMeals.mockResolvedValue([meal('m1')]);
    mockDb.fetchSavedMeals.mockResolvedValue([]);
    await useFood.getState().load();
    const s = useFood.getState();
    expect(s.loaded).toBe(true);
    expect(s.error).toBeNull();
    expect(s.goals).toEqual({ kcal: 1900, protein_g: 120, carbs_g: 200, fat_g: 65 });
    expect(s.meals.map((m) => m.id)).toEqual(['m1']);
    expect(mockDb.upsertTimezone).toHaveBeenCalledWith(
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    // A 35-day window: [start of 34 days ago, start of tomorrow).
    const [from, to] = mockDb.fetchMeals.mock.calls[0] as unknown as [string, string];
    expect(Date.parse(to) - Date.parse(from)).toBeGreaterThanOrEqual(35 * 86_400_000 - 3_600_000);
    expect(Date.parse(to) - Date.parse(from)).toBeLessThanOrEqual(35 * 86_400_000 + 3_600_000);
  });

  it('load() keeps in-flight local drafts the server does not know yet and upserts by id', async () => {
    const stale = { ...meal('m1'), note: 'stale local copy' };
    const inFlight = meal('draft-1', 'draft', '2026-12-03T13:00:00Z');
    const gone = meal('gone'); // confirmed locally but not in the server window any more
    useFood.setState({ meals: [stale, inFlight, gone] });
    mockDb.fetchGoals.mockResolvedValue(null);
    mockDb.fetchMeals.mockResolvedValue([
      meal('m1'),
      meal('m2', 'confirmed', '2026-12-02T12:00:00Z'),
    ]);
    mockDb.fetchSavedMeals.mockResolvedValue([]);
    await useFood.getState().load();
    const meals = useFood.getState().meals;
    expect(meals.map((m) => m.id)).toEqual(['draft-1', 'm1', 'm2']);
    expect(meals.find((m) => m.id === 'm1')?.note).toBeNull();
  });

  it('load() surfaces a friendly error', async () => {
    mockDb.fetchGoals.mockRejectedValue(new Error('Couldn’t load your targets'));
    mockDb.fetchMeals.mockResolvedValue([]);
    mockDb.fetchSavedMeals.mockResolvedValue([]);
    await useFood.getState().load();
    expect(useFood.getState().error).toBe('couldn’t load your targets.');
    expect(useFood.getState().loaded).toBe(true);
  });

  it('deleteMeal is optimistic, passes the photo paths, and rolls back on failure', async () => {
    useFood.setState({ meals: [{ ...meal('m1'), photo_paths: ['u/m1/0.jpg'] }, meal('m2')] });
    mockDb.deleteMeal.mockRejectedValue(new Error('Couldn’t delete the meal'));
    await expect(useFood.getState().deleteMeal('m1')).rejects.toThrow('Couldn’t delete the meal');
    expect(useFood.getState().meals.map((m) => m.id)).toEqual(['m1', 'm2']);
    mockDb.deleteMeal.mockImplementation(async () => undefined);
    await useFood.getState().deleteMeal('m1');
    expect(mockDb.deleteMeal).toHaveBeenLastCalledWith('m1', ['u/m1/0.jpg']);
    expect(useFood.getState().meals.map((m) => m.id)).toEqual(['m2']);
  });

  it('createDraft records the device timezone on the meal', async () => {
    mockDb.insertDraft.mockResolvedValue(meal('d1', 'draft'));
    await useFood.getState().createDraft('photo', '2026-12-03T12:00:00Z');
    expect(mockDb.insertDraft).toHaveBeenCalledWith(
      'photo',
      '2026-12-03T12:00:00Z',
      expect.any(String),
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
  });

  it('confirmMeal replaces the draft with the server copy, or rolls back', async () => {
    useFood.setState({ meals: [meal('m1', 'draft')] });
    const patch = {
      eaten_at: '2026-12-03T12:00:00Z',
      meal_type: 'dinner' as const,
      note: null,
      items: [draftItem],
    };
    mockDb.confirmMeal.mockRejectedValue(new Error('Couldn’t save the meal'));
    await expect(useFood.getState().confirmMeal('m1', patch)).rejects.toThrow(
      'Couldn’t save the meal',
    );
    expect(useFood.getState().meals[0].status).toBe('draft');

    const saved = { ...meal('m1'), meal_type: 'dinner' as const };
    mockDb.confirmMeal.mockResolvedValue(saved);
    await useFood.getState().confirmMeal('m1', patch);
    expect(useFood.getState().meals[0]).toEqual(saved);
  });

  it('discardDraft refuses confirmed meals', async () => {
    useFood.setState({ meals: [meal('m1')] });
    await expect(useFood.getState().discardDraft('m1')).rejects.toThrow('Only drafts');
    expect(mockDb.deleteMeal).not.toHaveBeenCalled();
  });

  it('relog inserts a relog draft, confirms it, and cleans up on failure', async () => {
    mockDb.insertDraft.mockResolvedValue(meal('new', 'draft'));
    mockDb.confirmMeal.mockResolvedValue(meal('new'));
    const id = await useFood.getState().relog([draftItem], 'snack', '2026-12-03T15:00:00Z');
    expect(id).toBe('new');
    expect(mockDb.insertDraft).toHaveBeenCalledWith(
      'relog',
      '2026-12-03T15:00:00Z',
      'snack',
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    expect(useFood.getState().meals.map((m) => m.id)).toEqual(['new']);

    mockDb.insertDraft.mockResolvedValue(meal('bad', 'draft'));
    mockDb.confirmMeal.mockRejectedValue(new Error('nope'));
    mockDb.deleteMeal.mockImplementation(async () => undefined);
    await expect(useFood.getState().relog([draftItem], 'snack')).rejects.toThrow('nope');
    expect(mockDb.deleteMeal).toHaveBeenCalledWith('bad', []);
    expect(useFood.getState().meals.map((m) => m.id)).toEqual(['new']);
  });

  it('relog strips AI provenance: items become manual with no confidence, barcodes stay barcodes', async () => {
    mockDb.insertDraft.mockResolvedValue(meal('new', 'draft'));
    mockDb.confirmMeal.mockResolvedValue(meal('new'));
    const aiOriginal: AiItem = {
      name: 'Eggs',
      portion_desc: '2 large',
      grams: 100,
      kcal: 150,
      protein_g: 13,
      carbs_g: 1,
      fat_g: 10,
      confidence: 'high',
    };
    const fromAi: DraftItem = { ...draftItem, local_id: 'a', ai_original: aiOriginal };
    const fromBarcode: DraftItem = {
      ...draftItem,
      local_id: 'b',
      item_source: 'barcode',
      barcode: '5000159484695',
    };
    await useFood.getState().relog([fromAi, fromBarcode], 'snack');
    const [, patch] = mockDb.confirmMeal.mock.calls[0];
    expect(patch.items.map((i) => [i.item_source, i.confidence, i.ai_original])).toEqual([
      ['manual', null, null],
      ['barcode', null, null],
    ]);
    expect(patch.items[1].barcode).toBe('5000159484695');
  });

  it('photoUrl caches signed urls and refetches when fewer than five minutes remain', async () => {
    const nowSpy = jest.spyOn(Date, 'now');
    try {
      const t0 = Date.parse('2026-12-03T12:00:00Z');
      nowSpy.mockReturnValue(t0);
      mockDb.signedPhotoUrl.mockResolvedValue('https://signed/1');
      expect(await useFood.getState().photoUrl('u/m/0.jpg')).toBe('https://signed/1');
      expect(await useFood.getState().photoUrl('u/m/0.jpg')).toBe('https://signed/1');
      expect(mockDb.signedPhotoUrl).toHaveBeenCalledTimes(1);

      // Still comfortably valid: just over five minutes left.
      nowSpy.mockReturnValue(t0 + 3600_000 - SIGNED_URL_REFRESH_MARGIN_MS - 1000);
      expect(await useFood.getState().photoUrl('u/m/0.jpg')).toBe('https://signed/1');
      expect(mockDb.signedPhotoUrl).toHaveBeenCalledTimes(1);

      // Inside the margin: refetched.
      nowSpy.mockReturnValue(t0 + 3600_000 - SIGNED_URL_REFRESH_MARGIN_MS + 1000);
      mockDb.signedPhotoUrl.mockResolvedValue('https://signed/2');
      expect(await useFood.getState().photoUrl('u/m/0.jpg')).toBe('https://signed/2');
      expect(mockDb.signedPhotoUrl).toHaveBeenCalledTimes(2);
    } finally {
      nowSpy.mockRestore();
    }
  });

  it('lookupBarcode calls Open Food Facts with the agreed fields and user agent', async () => {
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 1,
          product: { product_name: 'Oats', nutriments: { 'energy-kcal_100g': 380 } },
        }),
        { status: 200 },
      ),
    );
    const realFetch = globalThis.fetch;
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    try {
      const p = await useFood.getState().lookupBarcode('500 015 9484695');
      expect(p?.name).toBe('Oats');
      expect(p?.barcode).toBe('5000159484695');
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(
        'https://world.openfoodfacts.org/api/v2/product/5000159484695.json?fields=product_name,product_name_en,generic_name,brands,nutriments,serving_quantity',
      );
      expect((init?.headers as Record<string, string>)['User-Agent']).toBe(
        'AnnieLifeOS/0.1 (personal)',
      );

      fetchMock.mockResolvedValue(new Response('{}', { status: 404 }));
      expect(await useFood.getState().lookupBarcode('1')).toBeNull();
    } finally {
      globalThis.fetch = realFetch;
    }
  });

  it('addWater() adds a glass, saves the day total and never goes below zero', async () => {
    await useFood.getState().addWater('2026-12-03', 250);
    await useFood.getState().addWater('2026-12-03', 250);
    expect(useFood.getState().water['2026-12-03']).toBe(500);
    expect(mockDb.upsertWater).toHaveBeenLastCalledWith('2026-12-03', 500);

    await useFood.getState().addWater('2026-12-04', -250);
    expect(useFood.getState().water['2026-12-04']).toBeUndefined();
    expect(mockDb.upsertWater).toHaveBeenCalledTimes(2);
  });

  it('addWater() takes the tap back when the save fails', async () => {
    mockDb.upsertWater.mockRejectedValueOnce(new Error('offline'));
    await expect(useFood.getState().addWater('2026-12-03', 250)).rejects.toThrow('offline');
    expect(useFood.getState().water['2026-12-03']).toBe(0);
  });

  it('load() brings in water for the window', async () => {
    mockDb.fetchGoals.mockResolvedValue(null);
    mockDb.fetchMeals.mockResolvedValue([]);
    mockDb.fetchSavedMeals.mockResolvedValue([]);
    mockDb.fetchWater.mockResolvedValue({ '2026-12-03': 750 });
    await useFood.getState().load();
    expect(useFood.getState().water).toEqual({ '2026-12-03': 750 });
  });

  it('loadWrittenDays() keeps the server list, and the old one when the fetch fails', async () => {
    mockDb.fetchWrittenDays.mockResolvedValueOnce(['2026-03-02', '2026-12-10']);
    await useFood.getState().loadWrittenDays('2026-01-01', '2026-12-13');
    expect(mockDb.fetchWrittenDays).toHaveBeenCalledWith('2026-01-01', '2026-12-13');
    expect(useFood.getState().writtenDays).toEqual(['2026-03-02', '2026-12-10']);

    mockDb.fetchWrittenDays.mockRejectedValueOnce(new Error('offline'));
    await useFood.getState().loadWrittenDays('2026-01-01', '2026-12-13');
    expect(useFood.getState().writtenDays).toEqual(['2026-03-02', '2026-12-10']);
  });

  it('ensureDay() fetches a day before the loaded window and leaves recent days alone', async () => {
    mockDb.fetchMeals.mockResolvedValue([meal('old', 'confirmed', '2020-03-02T12:00:00Z')]);
    await useFood.getState().ensureDay('2020-03-02');
    expect(mockDb.fetchMeals).toHaveBeenCalledTimes(1);
    expect(useFood.getState().meals.map((m) => m.id)).toContain('old');

    const todayIso = new Date().toISOString().slice(0, 10);
    await useFood.getState().ensureDay(todayIso);
    expect(mockDb.fetchMeals).toHaveBeenCalledTimes(1);
  });
});
