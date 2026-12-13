/**
 * Seeded demo data: a fortnight of realistic UK meals, goals and favourites.
 * Everything is built relative to "today" in Europe/London so the week view
 * always has data. Pure: no IO. Only demo/db.ts reads this.
 */
import { addDays, deviceTimeZone, localDayOf, startOfDayIso } from '../domain/day';
import { lowerFirst } from '../domain/nutrition';
import { GLASS_ML } from '../domain/water';
import type {
  AiItem,
  Confidence,
  FoodGoals,
  ItemSource,
  Meal,
  MealItemRow,
  MealSource,
  MealType,
  SavedMeal,
} from '../domain/types';

/** The demo writes its meals in the device's zone so times read naturally wherever Annie is. */
export const DEMO_TZ = deviceTimeZone();
export const DEMO_USER_ID = 'demo-user';

/** Real food photos so thumbnails render on web without a storage bucket. */
export const PHOTOS = {
  salad: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
  eggs: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800',
  bowl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
  frenchToast: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800',
  pancakes: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800',
} as const;

// ---------------------------------------------------------------------------
// Food library

type Food = {
  name: string;
  portion: string;
  grams: number;
  kcal: number;
  p: number;
  c: number;
  f: number;
  confidence?: Confidence;
  barcode?: string;
};

const food = (
  name: string,
  portion: string,
  grams: number,
  kcal: number,
  p: number,
  c: number,
  f: number,
  confidence: Confidence = 'high',
): Food => ({ name, portion, grams, kcal, p, c, f, confidence });

const F = {
  oats: food('Porridge oats', '40 g dry', 40, 150, 5, 27, 3),
  milk: food('Semi-skimmed milk', '200 ml', 200, 100, 7, 10, 3.6, 'medium'),
  banana: food('Banana', '1 medium', 100, 89, 1.1, 23, 0.3),
  flatWhite: food('Flat white', 'small, whole milk', 160, 170, 9, 13, 9, 'medium'),
  oatLatte: food('Oat latte', 'regular', 240, 160, 4, 20, 6, 'medium'),
  eggs: food('Fried eggs', '2 large', 100, 180, 13, 1, 14),
  sourdough: food('Sourdough toast', '2 thick slices', 80, 220, 8, 42, 1.5, 'medium'),
  butter: food('Butter', 'spread thinly', 10, 75, 0, 0, 8, 'low'),
  chicken: food('Grilled chicken breast', '1 breast', 150, 248, 46, 0, 5),
  leaves: food('Mixed salad leaves', 'large handful', 80, 16, 1.5, 2, 0.3),
  tomatoes: food('Cherry tomatoes', '8', 80, 14, 0.7, 3, 0.2),
  avocado: food('Avocado', 'half', 50, 80, 1, 4, 7, 'medium'),
  oil: food('Olive oil dressing', '1 tbsp', 10, 88, 0, 0, 10, 'low'),
  salmon: food('Baked salmon fillet', '1 fillet', 150, 310, 31, 0, 20),
  rice: food('Jasmine rice', '1 cup cooked', 180, 234, 5, 51, 0.5, 'medium'),
  edamame: food('Edamame', 'small handful', 60, 73, 7, 5, 3),
  soy: food('Soy & sesame dressing', '1 tbsp', 15, 40, 1, 3, 2.5, 'low'),
  penne: food('Penne', '90 g dry', 90, 320, 11, 64, 1.5, 'medium'),
  tomatoSauce: food('Tomato & basil sauce', '150 g', 150, 80, 2, 12, 2.5, 'medium'),
  parmesan: food('Parmesan', 'grated, 20 g', 20, 84, 7, 0, 6),
  pretSandwich: {
    ...food('Pret Chicken & Avocado Sandwich', '1 pack', 232, 466, 25, 40, 22),
    barcode: '5059183000210',
  },
  apple: food('Apple', '1 large', 180, 94, 0.5, 25, 0.3),
  peanutButter: food('Peanut butter', '1 heaped tbsp', 30, 180, 7, 6, 15),
  darkChoc: {
    ...food('Dark chocolate 70%', '3 squares', 30, 170, 2, 13, 12),
    barcode: '7622210100481',
  },
  yoghurt: food('Greek yoghurt 0%', '170 g pot', 170, 100, 17, 6, 0.7),
  berries: food('Mixed berries', 'handful', 80, 40, 0.5, 10, 0.2),
  honey: food('Honey', '1 tsp', 10, 30, 0, 8, 0),
  halloumi: food('Grilled halloumi', '80 g', 80, 256, 17, 2, 20),
  roastVeg: food('Roasted vegetables', 'large portion', 200, 150, 4, 20, 6, 'medium'),
  couscous: food('Couscous', '150 g cooked', 150, 170, 6, 35, 0.5, 'medium'),
  tofu: food('Crispy tofu', '150 g', 150, 180, 18, 4, 10, 'medium'),
  stirFryVeg: food('Stir-fry vegetables', '200 g', 200, 70, 4, 12, 1),
  noodles: food('Egg noodles', '150 g cooked', 150, 200, 6, 40, 1, 'medium'),
  stirFrySauce: food('Teriyaki sauce', '2 tbsp', 30, 60, 1, 8, 2),
  pancakes: food('American pancakes', '3 small', 150, 400, 10, 60, 12, 'medium'),
  mapleSyrup: food('Maple syrup', '1 tbsp', 20, 52, 0, 13, 0, 'medium'),
  frenchToast: food('French toast', '2 slices', 160, 420, 14, 48, 18, 'medium'),
  pizza: food('Margherita pizza', '3 slices', 270, 660, 27, 78, 25, 'medium'),
  hummus: food('Hummus', '100 g', 100, 160, 7, 12, 10),
  crackers: food('Seeded crackers', '6', 40, 170, 4, 24, 6, 'medium'),
  roastChicken: food('Roast chicken', 'leg & thigh', 150, 240, 40, 0, 8),
  roastPotatoes: food('Roast potatoes', '4', 150, 220, 3, 34, 8, 'medium'),
  greens: food('Steamed greens', 'portion', 150, 60, 3, 10, 1),
  gravy: food('Gravy', '50 ml', 50, 30, 1, 4, 1, 'low'),
} satisfies Record<string, Food>;

/** Named plates, reused across days so favourites and relogs feel real. */
const PLATES = {
  porridge: [F.oats, F.milk, F.banana],
  flatWhite: [F.flatWhite],
  oatLatte: [F.oatLatte],
  eggsOnSourdough: [F.eggs, F.sourdough, F.butter],
  chickenSalad: [F.chicken, F.leaves, F.tomatoes, F.avocado, F.oil],
  salmonRice: [F.salmon, F.rice, F.edamame, F.soy],
  pasta: [F.penne, F.tomatoSauce, F.parmesan, F.oil],
  pret: [F.pretSandwich],
  applePb: [F.apple, F.peanutButter],
  darkChoc: [F.darkChoc],
  yoghurt: [F.yoghurt, F.berries, F.honey],
  halloumi: [F.halloumi, F.roastVeg, F.couscous],
  stirFry: [F.tofu, F.stirFryVeg, F.noodles, F.stirFrySauce],
  pancakes: [F.pancakes, F.mapleSyrup, F.berries],
  frenchToast: [F.frenchToast, F.berries, F.mapleSyrup],
  pizza: [F.pizza],
  hummus: [F.hummus, F.crackers, F.tomatoes],
  roast: [F.roastChicken, F.roastPotatoes, F.greens, F.gravy],
} satisfies Record<string, Food[]>;

type PlateKey = keyof typeof PLATES;

// ---------------------------------------------------------------------------
// Row builders

const aiItem = (f: Food): AiItem => ({
  name: f.name,
  portion_desc: f.portion,
  grams: f.grams,
  kcal: f.kcal,
  protein_g: f.p,
  carbs_g: f.c,
  fat_g: f.f,
  confidence: f.confidence ?? 'high',
});

const itemSourceFor = (source: MealSource, f: Food): ItemSource => {
  if (f.barcode && source === 'barcode') return 'barcode';
  if (source === 'photo' || source === 'text') return 'ai';
  return 'manual';
};

const itemRow = (mealId: string, source: MealSource, f: Food, position: number): MealItemRow => {
  const item_source = itemSourceFor(source, f);
  return {
    id: `${mealId}-i${position}`,
    meal_id: mealId,
    name: lowerFirst(f.name),
    portion_desc: f.portion,
    grams: f.grams,
    kcal: f.kcal,
    protein_g: f.p,
    carbs_g: f.c,
    fat_g: f.f,
    confidence:
      item_source === 'ai' ? (f.confidence ?? 'high') : item_source === 'barcode' ? 'high' : null,
    item_source,
    barcode: item_source === 'barcode' ? (f.barcode ?? null) : null,
    ai_original: item_source === 'ai' ? aiItem(f) : null,
    position,
  };
};

type Entry = {
  /** Days before today (0 = today). */
  dayOffset: number;
  /** Local wall-clock time, "HH:MM". */
  time: string;
  type: MealType;
  source: MealSource;
  plate: PlateKey;
  photo?: keyof typeof PHOTOS;
  note?: string;
};

/** An instant `time` on the local day `dayOffset` days ago, as ISO. */
export const demoInstant = (today: string, dayOffset: number, time: string): string => {
  const [h, m] = time.split(':').map(Number);
  const midnight = Date.parse(startOfDayIso(addDays(today, -dayOffset), DEMO_TZ));
  return new Date(midnight + (h * 60 + m) * 60_000).toISOString();
};

const mealFromEntry = (today: string, e: Entry, index: number): Meal => {
  const id = `demo-meal-${index + 1}`;
  const eaten_at = demoInstant(today, e.dayOffset, e.time);
  return {
    id,
    eaten_at,
    eaten_tz: DEMO_TZ,
    meal_type: e.type,
    source: e.source,
    status: 'confirmed',
    photo_paths: e.photo ? [PHOTOS[e.photo]] : [],
    note: e.note ?? null,
    created_at: eaten_at,
    updated_at: eaten_at,
    items: PLATES[e.plate].map((f, i) => itemRow(id, e.source, f, i)),
  };
};

/**
 * Eleven logged days across the last thirteen. Offsets 4 and 6 are skipped so
 * this week reads "5 of 7 days logged". Offset 2 lands at ~2,150 kcal, over
 * the 1,900 target, so the neutral over-target treatment is visible.
 */
const ENTRIES: Entry[] = [
  // today: breakfast and lunch so far
  { dayOffset: 0, time: '08:10', type: 'breakfast', source: 'text', plate: 'porridge' },
  {
    dayOffset: 0,
    time: '13:05',
    type: 'lunch',
    source: 'photo',
    plate: 'chickenSalad',
    photo: 'salad',
  },
  // yesterday
  {
    dayOffset: 1,
    time: '08:30',
    type: 'breakfast',
    source: 'photo',
    plate: 'eggsOnSourdough',
    photo: 'eggs',
  },
  { dayOffset: 1, time: '10:45', type: 'snack', source: 'relog', plate: 'flatWhite' },
  { dayOffset: 1, time: '13:00', type: 'lunch', source: 'barcode', plate: 'pret' },
  {
    dayOffset: 1,
    time: '19:30',
    type: 'dinner',
    source: 'photo',
    plate: 'salmonRice',
    photo: 'bowl',
  },
  // over target (~2,150 kcal)
  { dayOffset: 2, time: '08:00', type: 'breakfast', source: 'text', plate: 'eggsOnSourdough' },
  { dayOffset: 2, time: '10:30', type: 'snack', source: 'relog', plate: 'flatWhite' },
  { dayOffset: 2, time: '13:15', type: 'lunch', source: 'text', plate: 'pasta' },
  { dayOffset: 2, time: '16:30', type: 'snack', source: 'manual', plate: 'applePb' },
  {
    dayOffset: 2,
    time: '20:00',
    type: 'dinner',
    source: 'photo',
    plate: 'pizza',
    photo: 'pizza',
    note: 'Friday pizza night',
  },
  { dayOffset: 3, time: '07:50', type: 'breakfast', source: 'manual', plate: 'yoghurt' },
  { dayOffset: 3, time: '12:45', type: 'lunch', source: 'relog', plate: 'chickenSalad' },
  { dayOffset: 3, time: '19:00', type: 'dinner', source: 'text', plate: 'stirFry' },
  // offset 4: nothing logged
  {
    dayOffset: 5,
    time: '09:30',
    type: 'breakfast',
    source: 'photo',
    plate: 'pancakes',
    photo: 'pancakes',
  },
  { dayOffset: 5, time: '13:30', type: 'lunch', source: 'text', plate: 'hummus' },
  { dayOffset: 5, time: '18:30', type: 'dinner', source: 'text', plate: 'roast', note: 'At mum’s' },
  // offset 6: nothing logged
  {
    dayOffset: 7,
    time: '08:20',
    type: 'breakfast',
    source: 'photo',
    plate: 'eggsOnSourdough',
    photo: 'eggs',
  },
  { dayOffset: 7, time: '12:50', type: 'lunch', source: 'barcode', plate: 'pret' },
  { dayOffset: 7, time: '16:00', type: 'snack', source: 'manual', plate: 'applePb' },
  { dayOffset: 7, time: '19:30', type: 'dinner', source: 'text', plate: 'pasta' },
  {
    dayOffset: 8,
    time: '09:40',
    type: 'breakfast',
    source: 'photo',
    plate: 'frenchToast',
    photo: 'frenchToast',
  },
  {
    dayOffset: 8,
    time: '13:30',
    type: 'lunch',
    source: 'photo',
    plate: 'chickenSalad',
    photo: 'salad',
  },
  { dayOffset: 8, time: '19:15', type: 'dinner', source: 'text', plate: 'stirFry' },
  { dayOffset: 9, time: '08:15', type: 'breakfast', source: 'relog', plate: 'porridge' },
  { dayOffset: 9, time: '10:40', type: 'snack', source: 'relog', plate: 'flatWhite' },
  { dayOffset: 9, time: '13:00', type: 'lunch', source: 'text', plate: 'salmonRice' },
  { dayOffset: 9, time: '19:45', type: 'dinner', source: 'text', plate: 'halloumi' },
  { dayOffset: 10, time: '08:05', type: 'breakfast', source: 'text', plate: 'porridge' },
  { dayOffset: 10, time: '13:10', type: 'lunch', source: 'text', plate: 'hummus' },
  {
    dayOffset: 10,
    time: '19:20',
    type: 'dinner',
    source: 'photo',
    plate: 'salmonRice',
    photo: 'bowl',
  },
  { dayOffset: 10, time: '21:00', type: 'snack', source: 'barcode', plate: 'darkChoc' },
  { dayOffset: 11, time: '07:45', type: 'breakfast', source: 'manual', plate: 'yoghurt' },
  { dayOffset: 11, time: '10:30', type: 'snack', source: 'relog', plate: 'flatWhite' },
  { dayOffset: 11, time: '12:40', type: 'lunch', source: 'relog', plate: 'chickenSalad' },
  { dayOffset: 11, time: '19:30', type: 'dinner', source: 'text', plate: 'halloumi' },
  { dayOffset: 12, time: '08:25', type: 'breakfast', source: 'text', plate: 'eggsOnSourdough' },
  { dayOffset: 12, time: '13:00', type: 'lunch', source: 'barcode', plate: 'pret' },
  { dayOffset: 12, time: '19:40', type: 'dinner', source: 'text', plate: 'pasta' },
  { dayOffset: 12, time: '15:30', type: 'snack', source: 'text', plate: 'oatLatte' },
];

/** An unfinished photo meal from earlier today: the photo is attached, nothing analysed yet. */
const draftMeal = (nowIso: string): Meal => {
  const eaten_at = new Date(Date.parse(nowIso) - 12 * 60_000).toISOString();
  return {
    id: 'demo-meal-draft',
    eaten_at,
    eaten_tz: DEMO_TZ,
    meal_type: 'snack',
    source: 'photo',
    status: 'draft',
    photo_paths: [PHOTOS.frenchToast],
    note: null,
    created_at: eaten_at,
    updated_at: eaten_at,
    items: [],
  };
};

const savedItems = (plate: PlateKey, source: MealSource): SavedMeal['items'] =>
  PLATES[plate].map((f) => {
    const item_source = itemSourceFor(source, f);
    return {
      name: f.name,
      portion_desc: f.portion,
      grams: f.grams,
      kcal: f.kcal,
      protein_g: f.p,
      carbs_g: f.c,
      fat_g: f.f,
      confidence: item_source === 'manual' ? null : (f.confidence ?? 'high'),
      item_source,
      barcode: item_source === 'barcode' ? (f.barcode ?? null) : null,
    };
  });

export type DemoSeed = {
  goals: FoodGoals;
  meals: Meal[];
  saved: SavedMeal[];
  /** local day → ml */
  water: Record<string, number>;
};

/** Build the whole seed for the instant `nowIso` (defaults to now). */
export const buildSeed = (nowIso: string = new Date().toISOString()): DemoSeed => {
  const today = localDayOf(nowIso, DEMO_TZ);
  const meals = [...ENTRIES.map((e, i) => mealFromEntry(today, e, i)), draftMeal(nowIso)];
  const savedAt = (offset: number, time: string) => demoInstant(today, offset, time);
  /** Glasses of water over the last week, today first. */
  const glasses = [2, 6, 5, 7, 4, 6, 3];
  return {
    water: Object.fromEntries(glasses.map((g, i) => [addDays(today, -i), g * GLASS_ML])),
    goals: {
      id: 'demo-goals',
      effective_from: addDays(today, -30),
      kcal: 1900,
      protein_g: 120,
      carbs_g: 200,
      fat_g: 65,
    },
    meals,
    saved: [
      {
        id: 'demo-saved-1',
        name: 'usual breakfast',
        items: [...savedItems('porridge', 'text'), ...savedItems('flatWhite', 'text')],
        created_at: savedAt(12, '09:00'),
      },
      {
        id: 'demo-saved-2',
        name: 'post-spin lunch',
        items: savedItems('chickenSalad', 'photo'),
        created_at: savedAt(8, '14:00'),
      },
      {
        id: 'demo-saved-3',
        name: 'flat white',
        items: savedItems('flatWhite', 'text'),
        created_at: savedAt(11, '10:35'),
      },
    ],
  };
};
