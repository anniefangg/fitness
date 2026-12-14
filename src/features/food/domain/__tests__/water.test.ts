import { describe, expect, it } from '@jest/globals';

import { fmtWater, GLASS_ML, MAX_WATER_ML, nextWater } from '../water';

describe('water', () => {
  it('adds and takes back a glass', () => {
    expect(nextWater(0, GLASS_ML)).toBe(250);
    expect(nextWater(500, -GLASS_ML)).toBe(250);
  });

  it('never goes below zero or past the bound', () => {
    expect(nextWater(100, -GLASS_ML)).toBe(0);
    expect(nextWater(MAX_WATER_ML, GLASS_ML)).toBe(MAX_WATER_ML);
  });

  it('formats millilitres, then litres', () => {
    expect(fmtWater(0)).toBe('0 ml');
    expect(fmtWater(750)).toBe('750 ml');
    expect(fmtWater(1000)).toBe('1 l');
    expect(fmtWater(1250)).toBe('1.25 l');
    expect(fmtWater(1500)).toBe('1.5 l');
  });
});
