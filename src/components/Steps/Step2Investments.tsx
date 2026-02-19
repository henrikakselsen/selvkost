import React, { useCallback } from 'react';
import { InvestmentPlan, InvestmentCategory, NUM_YEARS, DEPRECIATION_OPTIONS } from '../../types';
import { NumberInput } from '../UI/NumberInput';
import { YearGrid } from '../UI/YearGrid';
import { formatNumber } from '../../utils/formatters';
import './Steps.css';

interface Step2Props {
  plan: InvestmentPlan;
  baseYear: number;
  onChange: (plan: InvestmentPlan) => void;
  investmentSums: number[] | null;
  getError: (field: string) => string | undefined;
}

export const Step2Investments: React.FC<Step2Props> = ({
  plan,
  baseYear,
  onChange,
  investmentSums,
  getError,
}) => {
  const years = Array.from({ length: NUM_YEARS }, (_, i) => baseYear + i);

  const addCategory = useCallback(() => {
    const newCat: InvestmentCategory = {
      id: `cat-${Date.now()}`,
      name: 'Ny kategori',
      depreciationYears: 20,
      amounts: {},
    };
    onChange({ ...plan, categories: [...plan.categories, newCat] });
  }, [plan, onChange]);

  const removeCategory = useCallback(
    (id: string) => {
      onChange({
        ...plan,
        categories: plan.categories.filter((c) => c.id !== id),
      });
    },
    [plan, onChange]
  );

  const updateCategory = useCallback(
    (id: string, updates: Partial<InvestmentCategory>) => {
      onChange({
        ...plan,
        categories: plan.categories.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      });
    },
    [plan, onChange]
  );

  const updateCategoryAmount = useCallback(
    (id: string, year: number, value: number) => {
      onChange({
        ...plan,
        categories: plan.categories.map((c) =>
          c.id === id ? { ...c, amounts: { ...c.amounts, [year]: value } } : c
        ),
      });
    },
    [plan, onChange]
  );

  return (
    <div className="step-content">
      <h2 className="step-title">Steg 2: Investeringsplan</h2>
      <p className="step-description">
        Definer investeringskategorier med avskrivningstid og beløp per år (i dagens kroneverdi).
        Prisvekst legges til automatisk.
      </p>

      <div className="card">
        <h3 className="card-title">Kapitalkostnader — startbalanse</h3>
        <div className="form-row">
          <NumberInput
            label="Inn-balanse basisår (kr)"
            value={plan.startingBalance}
            onChange={(v) => onChange({ ...plan, startingBalance: v })}
            suffix="kr"
            integer
            min={0}
            error={getError('startingBalance')}
          />
          <NumberInput
            label="Vektet avskrivningstid (tidligere investeringer)"
            value={plan.weightedDepreciationYears}
            onChange={(v) => onChange({ ...plan, weightedDepreciationYears: v })}
            suffix="år"
            integer
            min={1}
            error={getError('weightedDepreciationYears')}
          />
        </div>
      </div>

      {plan.categories.map((cat) => (
        <div key={cat.id} className="card investment-card">
          <div className="investment-header">
            <input
              type="text"
              className="investment-name-input"
              value={cat.name}
              onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
            />
            <div className="investment-depreciation">
              <label className="depreciation-label">Avskrivningstid:</label>
              <select
                className="depreciation-select"
                value={cat.depreciationYears}
                onChange={(e) =>
                  updateCategory(cat.id, { depreciationYears: Number(e.target.value) })
                }
              >
                {DEPRECIATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt} år
                  </option>
                ))}
              </select>
            </div>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => removeCategory(cat.id)}
            >
              Fjern
            </button>
          </div>
          <YearGrid
            years={years}
            label="Investeringsbeløp per år (kr, dagens kroneverdi)"
            values={cat.amounts}
            onChange={(year, value) => updateCategoryAmount(cat.id, year, value)}
            suffix="kr"
            integer
          />
        </div>
      ))}

      <button className="btn btn-accent add-category-btn" onClick={addCategory}>
        + Legg til kategori
      </button>

      {investmentSums && (
        <div className="card readonly-card">
          <h3 className="card-title">Sum investeringsplan inkl. prisvekst</h3>
          <div className="year-grid-scroll">
            <div className="year-grid-row">
              {years.map((year, i) => (
                <div key={year} className="year-grid-cell">
                  <div className="year-grid-header">{year}</div>
                  <div className="readonly-cell">{formatNumber(investmentSums[i])} kr</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
