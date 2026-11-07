import { describe, it, expect } from 'vitest';
import { calculateRoi, defaultInputs } from './roi';
describe('ROI model', () => {
  it('separates capacity value from cash and permits a negative case', () => {
    const r = calculateRoi(defaultInputs);
    expect(r.hoursSaved).toBe(1200);
    expect(r.capacityValue).toBe(1080000);
    expect(r.cashSavings).toBe(324000);
    expect(r.firstYearCost).toBe(420000);
    expect(r.firstYearNet).toBe(-96000);
    expect(r.roiPercent).toBeCloseTo(-22.857);
    expect(r.paybackMonths).toBe(60);
  });
  it('zero adoption generates no benefit and no fictional payback', () => {
    const r = calculateRoi({ ...defaultInputs, adoptionPercent: 0 });
    expect(r.hoursSaved).toBe(0);
    expect(r.firstYearNet).toBe(-420000);
    expect(r.paybackMonths).toBeNull();
    expect(r.breakEvenRealizationPercent).toBeNull();
  });
  it('does not divide by zero when costs are zero', () => {
    const r = calculateRoi({
      ...defaultInputs,
      annualSubscription: 0,
      annualOperatingCost: 0,
      firstYearImplementation: 0,
    });
    expect(r.roiPercent).toBeNull();
    expect(r.paybackMonths).toBeNull();
  });
  it('does not treat all capacity as cash', () => {
    const r = calculateRoi({ ...defaultInputs, cashRealizationPercent: 0 });
    expect(r.capacityValue).toBeGreaterThan(0);
    expect(r.cashSavings).toBe(0);
  });
  it.each([-1, NaN, Infinity])('rejects invalid input %s', (n) =>
    expect(() => calculateRoi({ ...defaultInputs, hourlyCost: n })).toThrow(),
  );
  it('rejects out-of-range percentages', () =>
    expect(() => calculateRoi({ ...defaultInputs, adoptionPercent: 101 })).toThrow());
});
