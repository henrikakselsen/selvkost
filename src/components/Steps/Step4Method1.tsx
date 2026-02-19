import React from 'react';
import { CalculationResults, NUM_YEARS } from '../../types';
import { formatNumber, formatPercent } from '../../utils/formatters';
import './Steps.css';

interface Step4Props {
  baseYear: number;
  results: CalculationResults | null;
}

export const Step4Method1: React.FC<Step4Props> = ({ baseYear, results }) => {
  const years = Array.from({ length: NUM_YEARS }, (_, i) => baseYear + i);

  if (!results) {
    return (
      <div className="step-content">
        <h2 className="step-title">Steg 4: Utjevningsmetode 1 — Jevn gebyrvekst</h2>
        <div className="card">
          <p className="empty-state">Fyll ut steg 1–3 for å se beregninger.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="step-content">
      <h2 className="step-title">Steg 4: Utjevningsmetode 1 — Jevn gebyrvekst</h2>
      <p className="step-description">
        Finner en konstant vekstrate slik at nåverdien av gebyrinntektene over perioden tilsvarer
        nåverdien av selvkostnadene.
      </p>

      <div className="card">
        <h3 className="card-title">Beregnet vekstrate</h3>
        <div className="key-value">
          <span className="key-label">Årlig vekstrate:</span>
          <span className="key-value-text">{formatPercent(results.growthRate1 * 100, 2)}</span>
        </div>
      </div>

      <div className="card readonly-card">
        <h3 className="card-title">Utjevnet gebyrberegning</h3>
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
                <td className="row-label-cell">Utjevnede gebyrinntekter</td>
                {results.leveling1.map((l) => (
                  <td key={l.year}>{formatNumber(l.leveledIncome)}</td>
                ))}
              </tr>
              <tr>
                <td className="row-label-cell">Faktisk selvkost</td>
                {results.selvkost.map((s) => (
                  <td key={s.year}>{formatNumber(s.totalSelvkost)}</td>
                ))}
              </tr>
              <tr className="highlight-row">
                <td className="row-label-cell">Gebyr per abonnent (nominelt)</td>
                {results.leveling1.map((l) => (
                  <td key={l.year}>{formatNumber(l.feePerSubscriber)} kr</td>
                ))}
              </tr>
              <tr className="highlight-row">
                <td className="row-label-cell">Gebyr faste kroner</td>
                {results.leveling1.map((l) => (
                  <td key={l.year}>{formatNumber(l.feeFixedKroner)} kr</td>
                ))}
              </tr>
              <tr>
                <td className="row-label-cell">Endring faste kr (%)</td>
                {results.leveling1.map((l) => (
                  <td key={l.year}>
                    {l.feeChangePercent !== null
                      ? `${l.feeChangePercent.toFixed(1).replace('.', ',')} %`
                      : '—'}
                  </td>
                ))}
              </tr>
              <tr className="separator-row">
                <td colSpan={years.length + 1}></td>
              </tr>
              <tr>
                <td className="row-label-cell">Selvkostfond resultat</td>
                {results.leveling1.map((l) => (
                  <td key={l.year} className={l.fundResult < 0 ? 'negative' : ''}>
                    {formatNumber(l.fundResult)}
                  </td>
                ))}
              </tr>
              <tr className="total-row">
                <td className="row-label-cell">Selvkostfond balanse</td>
                {results.leveling1.map((l) => (
                  <td key={l.year} className={l.fundBalance < 0 ? 'negative' : ''}>
                    {formatNumber(l.fundBalance)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
