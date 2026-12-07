import { describe, expect, it } from '@jest/globals';

import { parseOpenFoodFacts } from '../barcode';

const full = {
  code: '5000159484695',
  status: 1,
  status_verbose: 'product found',
  product: {
    product_name: 'Snickers',
    product_name_en: 'Snickers bar',
    brands: 'Snickers, Mars',
    serving_quantity: '48',
    nutriments: {
      'energy-kcal_100g': 488,
      'energy-kcal_serving': 234,
      energy_100g: 2042,
      proteins_100g: 8.6,
      carbohydrates_100g: 60.5,
      fat_100g: 23.9,
      sugars_100g: 51.9,
    },
  },
};

const kjOnly = {
  status: 1,
  product: {
    generic_name: 'Rolled oats',
    brands: 'Quaker',
    serving_quantity: 40,
    nutriments: {
      energy_100g: 1590,
      energy_unit: 'kJ',
      proteins_100g: '11',
      carbohydrates_100g: '60',
      fat_100g: '8.1',
    },
  },
};

const notFound = { code: '0000000000000', status: 0, status_verbose: 'product not found' };

describe('parseOpenFoodFacts', () => {
  it('reads a full product', () => {
    expect(parseOpenFoodFacts(full, '5000159484695')).toEqual({
      barcode: '5000159484695',
      name: 'Snickers',
      brand: 'Snickers',
      per100g: { kcal: 488, protein_g: 8.6, carbs_g: 60.5, fat_g: 23.9 },
      serving_g: 48,
    });
  });

  it('falls back to kJ, generic_name and numeric strings', () => {
    const p = parseOpenFoodFacts(kjOnly, '123');
    expect(p).not.toBeNull();
    expect(p?.name).toBe('Rolled oats');
    expect(p?.brand).toBe('Quaker');
    expect(p?.barcode).toBe('123');
    expect(p?.per100g).toEqual({ kcal: 380, protein_g: 11, carbs_g: 60, fat_g: 8.1 });
    expect(p?.serving_g).toBe(40);
  });

  it('prefers product_name_en over generic_name when product_name is empty', () => {
    const p = parseOpenFoodFacts(
      {
        status: 1,
        product: {
          product_name: '',
          product_name_en: 'Oat milk',
          generic_name: 'Drink',
          nutriments: { 'energy-kcal_100g': 46 },
        },
      },
      '1',
    );
    expect(p?.name).toBe('Oat milk');
    expect(p?.brand).toBeNull();
    expect(p?.serving_g).toBeNull();
    expect(p?.per100g).toEqual({ kcal: 46, protein_g: 0, carbs_g: 0, fat_g: 0 });
  });

  it('returns null when not found, when there is no energy, or for junk', () => {
    expect(parseOpenFoodFacts(notFound, '0000000000000')).toBeNull();
    expect(
      parseOpenFoodFacts({ status: 1, product: { product_name: 'Mystery', nutriments: {} } }, '1'),
    ).toBeNull();
    expect(
      parseOpenFoodFacts({ status: 1, product: { nutriments: { 'energy-kcal_100g': 10 } } }, '1'),
    ).toBeNull();
    expect(parseOpenFoodFacts(null, '1')).toBeNull();
    expect(parseOpenFoodFacts('nope', '1')).toBeNull();
    expect(parseOpenFoodFacts([], '1')).toBeNull();
  });
});
