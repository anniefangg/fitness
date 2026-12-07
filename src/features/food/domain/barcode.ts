/**
 * Open Food Facts v2 product JSON → BarcodeProduct (per 100 g). Pure.
 * Returns null when the product is missing or has no usable energy value.
 */
import type { BarcodeProduct, Macros } from './types';

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** OFF numbers arrive as numbers or numeric strings; anything else is missing. */
const num = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

const str = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() !== '' ? v.trim() : null;

const round1 = (n: number) => Math.round(n * 10) / 10;

export const parseOpenFoodFacts = (json: unknown, barcode: string): BarcodeProduct | null => {
  if (!isRecord(json)) return null;
  if (num(json.status) !== 1) return null;
  const product = json.product;
  if (!isRecord(product)) return null;

  const name =
    str(product.product_name) ?? str(product.product_name_en) ?? str(product.generic_name);
  if (!name) return null;

  const nutriments = isRecord(product.nutriments) ? product.nutriments : {};
  let kcal = num(nutriments['energy-kcal_100g']);
  if (kcal == null) {
    const kj = num(nutriments['energy-kj_100g']) ?? num(nutriments['energy_100g']);
    if (kj != null) kcal = kj / 4.184;
  }
  if (kcal == null) return null;

  const per100g: Macros = {
    kcal: Math.round(kcal),
    protein_g: round1(num(nutriments.proteins_100g) ?? 0),
    carbs_g: round1(num(nutriments.carbohydrates_100g) ?? 0),
    fat_g: round1(num(nutriments.fat_100g) ?? 0),
  };

  const serving = num(product.serving_quantity);
  const brands = str(product.brands);

  return {
    barcode: str(product.code) ?? barcode,
    name,
    brand: brands ? brands.split(',')[0]?.trim() || null : null,
    per100g,
    serving_g: serving != null && serving > 0 ? round1(serving) : null,
  };
};
