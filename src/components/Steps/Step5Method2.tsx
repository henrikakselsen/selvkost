import React, { useCallback } from 'react';
import { FundInputs, CalculationResults, NUM_YEARS } from '../../types';
import { NumberInput } from '../UI/NumberInput';
import { YearGrid } from '../UI/YearGrid';
import { formatNumber, formatPercent } from '../../utils/formatters';
import './Steps.css';

interface Step5Props {
  fundInputs: FundInputs;
  baseYear: number;
  onChange: (inputs: FundInputs) => void;
  results: CalculationResults | null;
  getError: (field: string) => string | undefined;
}

export const Step5Method2: React.FC<Step5Props> = ({
  fundInputs,
  baseYear,
  onChange,
  results,
  getError,
}) => {
  const years = Array.from({ length: NUM_YEARS }, (_, i) => baseYear + i);

  const updateUsage = useCallback(
    (year: number, value: number) => {
      onChange({
        ...fundInputs,
        plannedUsage: { ...fundInputs.plannedUsage, [year]: value },
      });
    },
    [fundInputs, onChange]
  );

  return (
    <div className="step-content">
      <h2 className="step-title">Steg 5: Utjevningsmetode 2 — Med selvkostfond</h2>
      <p className="step-description">
        Bruk et eksisterende selvkostfond til å jevne ut gebyrnivået over tid.
      </p>

      <div className="card">
        <h3 className="card-title">Selvkostfond</h3>
        <div className="form-row">
          <NumberInput
            label="Inn-balanse fond (basisår)"
            value={fundInputs.startingBalance}
            onChange={(v) => onChange({ ...fundInputs, startingBalance: v })}
            suffix="kr"
            integer
            min={0}
            error={getError('fundStartingBalance')}
          />
        </div>

        <YearGrid
          years={years}
          label="Ønsket bruk av fond per år (kr)"
          values={fundInputs.plannedUsage}
          onChange={updateUsage}
          suffix="kr"
          integer
        />
      </div>

      {results && (
        <>
          <div className="card">
            <h3 className="card-title">Beregnet vekstrate</h3>
            <div className="key-value">
              <span className="key-label">Årlig vekstrate:</span>
              <span className="key-value-text">{formatPercent(results.growthRate2 * 100, 2)}</span>
            </div>
          </div>

          <div className="card readonly-card">
            <h3 className="card-title">Fondberegning og utjevnet gebyr</h3>
            <div className="data-table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="row-label-cell">Post</th>
                    {years.map((y) => (
                      <th key={y}>{y}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="row-label-cell">Fond inn-balanse</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>{formatNumber(l.fundInBalance)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Renter selvkostfond</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>{formatNumber(l.fundInterest)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Bruk av fond</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>{formatNumber(l.plannedUsage)}</td>
                    ))}
                  </tr>
                  <tr className="total-row">
                    <td className="row-label-cell">Fond ut-balanse</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year} className={l.fundOutBalance < 0 ? 'negative' : ''}>
                        {formatNumber(l.fundOutBalance)}
                      </td>
                    ))}
                  </tr>
                  <tr className="separator-row">
                    <td colSpan={years.length + 1}></td>
                  </tr>
                  <tr>
                    <td className="row-label-cell">Justert selvkost</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>{formatNumber(l.adjustedSelvkost)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Utjevnede inntekter</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>{formatNumber(l.leveledIncome)}</td>
                    ))}
                  </tr>
                  <tr className="highlight-row">
                    <td className="row-label-cell">Gebyr per abonnent (nominelt)</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>{formatNumber(l.feePerSubscriber)} kr</td>
                    ))}
                  </tr>
                  <tr className="highlight-row">
                    <td className="row-label-cell">Gebyr faste kroner</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>{formatNumber(l.feeFixedKroner)} kr</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Endring faste kr (%)</td>
                    {results.leveling2.map((l) => (
                      <td key={l.year}>
                        {l.feeChangePercent !== null
                          ? `${l.feeChangePercent.toFixed(1).replace('.', ',')} %`
                          : '—'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
