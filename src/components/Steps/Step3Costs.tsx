import React from 'react';
import { SelvkostInputs, CalculationResults, NUM_YEARS } from '../../types';
import { NumberInput } from '../UI/NumberInput';
import { formatNumber } from '../../utils/formatters';
import './Steps.css';

interface Step3Props {
  inputs: SelvkostInputs;
  baseYear: number;
  onChange: (inputs: SelvkostInputs) => void;
  results: CalculationResults | null;
}

export const Step3Costs: React.FC<Step3Props> = ({ inputs, baseYear, onChange, results }) => {
  const years = Array.from({ length: NUM_YEARS }, (_, i) => baseYear + i);

  return (
    <div className="step-content">
      <h2 className="step-title">Steg 3: Selvkostkalkyle</h2>
      <p className="step-description">
        Fyll inn basisårets driftskostnader og inntekter. Resten beregnes automatisk med KPI-vekst.
      </p>

      <div className="card">
        <h3 className="card-title">Driftskostnader (basisår)</h3>
        <div className="form-row">
          <NumberInput
            label="Direkte driftskostnader (lønn driftsoperatører, kjemikalier, slam­behandling, strøm, vedlikehold anlegg)"
            value={inputs.directOperatingCosts}
            onChange={(v) => onChange({ ...inputs, directOperatingCosts: v })}
            suffix="kr"
            integer
            min={0}
          />
          <NumberInput
            label="Indirekte driftskostnader (administrasjon, IT, kontorhold, internhusleie, forsikring)"
            value={inputs.indirectOperatingCosts}
            onChange={(v) => onChange({ ...inputs, indirectOperatingCosts: v })}
            suffix="kr"
            integer
            min={0}
          />
          <NumberInput
            label="Tilhørende inntekter (ikke gebyr)"
            value={inputs.otherIncome}
            onChange={(v) => onChange({ ...inputs, otherIncome: v })}
            suffix="kr"
            integer
            min={0}
          />
        </div>
      </div>

      {results && (
        <>
          <div className="card readonly-card">
            <h3 className="card-title">Selvkostberegning per år</h3>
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
                    <td className="row-label-cell">Direkte driftskostnader</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.directCosts)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Indirekte driftskostnader</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.indirectCosts)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Avskrivninger tidligere år</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.depreciationPrevious)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Avskrivninger nye investeringer</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.depreciationNew)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Kalkulatoriske renter</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.calcInterest)}</td>
                    ))}
                  </tr>
                  <tr className="deduction-row">
                    <td className="row-label-cell">− Tilknytningsgebyr</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.connectionFeeIncome)}</td>
                    ))}
                  </tr>
                  <tr className="deduction-row">
                    <td className="row-label-cell">− Andre inntekter</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.otherIncome)}</td>
                    ))}
                  </tr>
                  <tr className="total-row">
                    <td className="row-label-cell">Total selvkost</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.totalSelvkost)}</td>
                    ))}
                  </tr>
                  <tr className="separator-row">
                    <td colSpan={years.length + 1}></td>
                  </tr>
                  <tr>
                    <td className="row-label-cell">Antall abonnenter</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.subscribers)}</td>
                    ))}
                  </tr>
                  <tr className="highlight-row">
                    <td className="row-label-cell">Gebyr per abonnent (nominelt)</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.feePerSubscriber)} kr</td>
                    ))}
                  </tr>
                  <tr className="highlight-row">
                    <td className="row-label-cell">Gebyr faste kroner</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>{formatNumber(s.feeFixedKroner)} kr</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Endring faste kr (%)</td>
                    {results.selvkost.map((s) => (
                      <td key={s.year}>
                        {s.feeChangePercent !== null
                          ? `${s.feeChangePercent.toFixed(1).replace('.', ',')} %`
                          : '—'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card readonly-card">
            <h3 className="card-title">Kapitalkostnader</h3>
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
                    <td className="row-label-cell">Inn-balanse</td>
                    {results.capitalCosts.map((c) => (
                      <td key={c.year}>{formatNumber(c.inBalance)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Nye investeringer</td>
                    {results.capitalCosts.map((c) => (
                      <td key={c.year}>{formatNumber(c.newInvestments)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Avskr. tidligere</td>
                    {results.capitalCosts.map((c) => (
                      <td key={c.year}>{formatNumber(c.depreciationPrevious)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="row-label-cell">Avskr. nye inv.</td>
                    {results.capitalCosts.map((c) => (
                      <td key={c.year}>{formatNumber(c.depreciationNew)}</td>
                    ))}
                  </tr>
                  <tr className="total-row">
                    <td className="row-label-cell">Ut-balanse</td>
                    {results.capitalCosts.map((c) => (
                      <td key={c.year}>{formatNumber(c.outBalance)}</td>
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
