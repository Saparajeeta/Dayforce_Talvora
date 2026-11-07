/** Scenario estimates only. Capacity is not booked cash savings. */
export type RoiInputs = {
  annualCandidates: number;
  reviewMinutesSaved: number;
  annualInterviews: number;
  schedulingMinutesSaved: number;
  adoptionPercent: number;
  hourlyCost: number;
  cashRealizationPercent: number;
  annualSubscription: number;
  annualOperatingCost: number;
  firstYearImplementation: number;
};
export const defaultInputs: RoiInputs = {
  annualCandidates: 12000,
  reviewMinutesSaved: 8,
  annualInterviews: 1200,
  schedulingMinutesSaved: 20,
  adoptionPercent: 60,
  hourlyCost: 900,
  cashRealizationPercent: 30,
  annualSubscription: 240000,
  annualOperatingCost: 60000,
  firstYearImplementation: 120000,
};
export function calculateRoi(input: RoiInputs) {
  const entries = Object.values(input);
  if (entries.some((n) => !Number.isFinite(n) || n < 0))
    throw new Error('Inputs must be finite, non-negative numbers.');
  if (input.adoptionPercent > 100 || input.cashRealizationPercent > 100)
    throw new Error('Percentages cannot exceed 100.');
  const hoursSaved =
    ((input.annualCandidates * input.reviewMinutesSaved +
      input.annualInterviews * input.schedulingMinutesSaved) *
      input.adoptionPercent) /
    6000;
  const capacityValue = hoursSaved * input.hourlyCost;
  const cashSavings = (capacityValue * input.cashRealizationPercent) / 100;
  const recurringCost = input.annualSubscription + input.annualOperatingCost;
  const firstYearCost = recurringCost + input.firstYearImplementation;
  const firstYearNet = cashSavings - firstYearCost;
  const annualRecurringNet = cashSavings - recurringCost;
  const roiPercent = firstYearCost > 0 ? (firstYearNet / firstYearCost) * 100 : null;
  // Recurring costs spread evenly; implementation paid up front. No invented payback when cash flow is negative.
  const paybackMonths =
    input.firstYearImplementation > 0 && annualRecurringNet > 0
      ? input.firstYearImplementation / (annualRecurringNet / 12)
      : null;
  const breakEvenRealizationPercent =
    capacityValue > 0 ? (firstYearCost / capacityValue) * 100 : null;
  return {
    hoursSaved,
    capacityValue,
    cashSavings,
    firstYearCost,
    firstYearNet,
    annualRecurringNet,
    roiPercent,
    paybackMonths,
    breakEvenRealizationPercent,
  };
}
