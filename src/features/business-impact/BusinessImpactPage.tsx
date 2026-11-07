import { useState } from 'react';
import { Calculator, ShieldCheck } from 'lucide-react';
import { calculateRoi, defaultInputs, type RoiInputs } from './roi';
const money = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
const fields: { key: keyof RoiInputs; label: string; unit: string; max?: number }[] = [
  { key: 'annualCandidates', label: 'Candidates reviewed per year', unit: 'candidates' },
  { key: 'reviewMinutesSaved', label: 'Review time saved per candidate', unit: 'minutes' },
  { key: 'annualInterviews', label: 'Interviews scheduled per year', unit: 'interviews' },
  { key: 'schedulingMinutesSaved', label: 'Scheduling time saved per interview', unit: 'minutes' },
  { key: 'adoptionPercent', label: 'Effective adoption', unit: '%', max: 100 },
  { key: 'hourlyCost', label: 'Loaded recruiter cost per hour', unit: 'INR' },
  {
    key: 'cashRealizationPercent',
    label: 'Capacity converted into cash savings',
    unit: '%',
    max: 100,
  },
  { key: 'annualSubscription', label: 'Annual software subscription', unit: 'INR' },
  { key: 'annualOperatingCost', label: 'Annual AI, cloud, and support cost', unit: 'INR' },
  { key: 'firstYearImplementation', label: 'One-time implementation cost', unit: 'INR' },
];
export function BusinessImpactPage() {
  const [inputs, setInputs] = useState<RoiInputs>(defaultInputs);
  const roi = calculateRoi(inputs);
  return (
    <>
      <div className="info-banner">
        <ShieldCheck size={23} />
        <div>
          <strong>A business case, not a promise.</strong>
          <p>
            All defaults are illustrative assumptions. This prototype has not measured time savings.
            Reclaimed capacity is not cash profit unless spending is actually reduced.
          </p>
        </div>
      </div>
      <div className="impact-grid">
        <section className="panel impact-assumptions">
          <div className="section-top">
            <div>
              <h2>Scenario assumptions</h2>
              <p>Annual volumes · INR · pre-tax · no discounting</p>
            </div>
            <Calculator size={20} />
          </div>
          <div className="impact-fields">
            {fields.map((field) => (
              <label key={field.key}>
                {field.label}
                <div>
                  <input
                    type="number"
                    min={0}
                    max={field.max ?? 1000000000}
                    step="any"
                    value={inputs[field.key]}
                    onChange={(e) => {
                      const raw = Number(e.target.value);
                      const next = Number.isFinite(raw)
                        ? Math.min(field.max ?? 1000000000, Math.max(0, raw))
                        : 0;
                      setInputs({ ...inputs, [field.key]: next });
                    }}
                  />
                  <span>{field.unit}</span>
                </div>
              </label>
            ))}
          </div>
          <button className="btn secondary" onClick={() => setInputs({ ...defaultInputs })}>
            Reset assumptions
          </button>
        </section>
        <div>
          <section className="panel impact-results" aria-live="polite">
            <span className="eyebrow">ILLUSTRATIVE FIRST-YEAR BUSINESS CASE</span>
            <h2>
              {roi.firstYearNet >= 0
                ? 'Positive under these assumptions'
                : 'Not yet cash-profitable'}
            </h2>
            <div className="impact-net">{money(roi.firstYearNet)}</div>
            <p>First-year net cash benefit after subscription, operations, and implementation.</p>
            <dl>
              <div>
                <dt>Recruiter capacity reclaimed</dt>
                <dd>
                  {roi.hoursSaved.toLocaleString('en-IN', { maximumFractionDigits: 1 })} hours/year
                </dd>
              </div>
              <div>
                <dt>Value of that capacity (not cash)</dt>
                <dd>{money(roi.capacityValue)}</dd>
              </div>
              <div>
                <dt>Estimated cash savings</dt>
                <dd>{money(roi.cashSavings)}</dd>
              </div>
              <div>
                <dt>Total first-year cost</dt>
                <dd>{money(roi.firstYearCost)}</dd>
              </div>
              <div>
                <dt>First-year cash ROI</dt>
                <dd>
                  {roi.roiPercent === null ? 'N/A — zero cost' : roi.roiPercent.toFixed(1) + '%'}
                </dd>
              </div>
              <div>
                <dt>Recurring annual net cash benefit</dt>
                <dd>{money(roi.annualRecurringNet)}</dd>
              </div>
              <div>
                <dt>Implementation payback*</dt>
                <dd>
                  {roi.paybackMonths === null
                    ? 'Not applicable'
                    : roi.paybackMonths.toFixed(1) + ' months'}
                </dd>
              </div>
              <div>
                <dt>Cash realization needed to break even</dt>
                <dd>
                  {roi.breakEvenRealizationPercent === null
                    ? 'N/A — no capacity value'
                    : roi.breakEvenRealizationPercent > 100
                      ? 'Not possible at this capacity'
                      : roi.breakEvenRealizationPercent.toFixed(1) + '%'}
                </dd>
              </div>
            </dl>
            <small>
              *Assumes uniform monthly recurring savings/costs and implementation paid up front. No
              ramp-up or financing costs modeled.
            </small>
          </section>
          <div className="panel impact-next">
            <h2>What would make this defensible?</h2>
            <ol>
              <li>Measure baseline and assisted task times on comparable vacancies.</li>
              <li>Include failed parses, manual corrections, and onboarding in the cost.</li>
              <li>Have Finance validate avoided overtime, agency spend, or contractor expense.</li>
              <li>
                Keep hiring quality, privacy, accessibility, and human authority as release gates.
              </li>
            </ol>
            <p>
              Do not count faster hiring, better retention, or new sales as profit without evidence.
              Customer ROI and Talvora's own gross margin are separate models.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
