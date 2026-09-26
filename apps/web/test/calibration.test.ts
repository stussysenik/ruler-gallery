import { describe, expect, it } from 'vitest';
import { calibrate, projectMm, trueScaleCorrection } from '../src/lib/calibration.js';

describe('calibrate', () => {
  it('derives px/mm from a measured reference', () => {
    const result = calibrate({ px: 377.95, mm: 100 });
    expect(result?.pxPerMm).toBeCloseTo(3.7795, 4);
    expect(result?.dpi).toBe(96);
  });

  it('rejects a degenerate measurement', () => {
    expect(calibrate({ px: 0, mm: 100 })).toBeNull();
    expect(calibrate({ px: 377, mm: 0 })).toBeNull();
  });

  it('reports lower confidence for a small measured span', () => {
    expect(calibrate({ px: 100, mm: 100 })?.confidence).toBe('low');
    expect(calibrate({ px: 500, mm: 100 })?.confidence).toBe('nominal');
    expect(calibrate({ px: 1200, mm: 100 })?.confidence).toBe('high');
  });
});

describe('projection', () => {
  it('is null until the screen is calibrated', () => {
    expect(projectMm(100, null)).toBeNull();
    expect(trueScaleCorrection(null)).toBe(1);
  });

  it('round-trips a length through calibration', () => {
    const c = calibrate({ px: 377.95, mm: 100 });
    if (!c) throw new Error('expected calibration');
    expect(projectMm(100, c.pxPerMm) / 100).toBeCloseTo(c.pxPerMm, 6);
  });
});
