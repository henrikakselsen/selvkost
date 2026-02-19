import React from 'react';
import { CalculationResults } from '../../types';
import { SelvkostChart } from '../Charts/SelvkostChart';
import { ComparisonChart } from '../Charts/ComparisonChart';
import { FundChart } from '../Charts/FundChart';
import { formatNumber, formatPercent } from '../../utils/formatters';
import './Steps.css';

interface Step6Props {
  results: CalculationResults | null;
}

export const Step6Results: React.FC<Step6Props> = ({ results }) => {
  if (!results) {
    return (
      <div className="step-content">
        <h2 className="step-title">Resultat og grafer</h2>
        <div className="card">
          <p className="empty-state">Fyll ut steg 1–3 for å se resultater.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="step-content">
      <h2 className="step-title">Resultat og grafer</h2>

      <div className="card">
        <h3 className="card-title">Oppsummering</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Basisår selvkost</span>
            <span className="summary-value">{formatNumber(results.selvkost[0].totalSelvkost)} kr</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Sluttår selvkost</span>
            <span className="summary-value">
              {formatNumber(results.selvkost[results.selvkost.length - 1].totalSelvkost)} kr
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Gebyr basisår (uten utjevning)</span>
            <span className="summary-value">{formatNumber(results.selvkost[0].feePerSubscriber)} kr</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Vekstrate metode 1</span>
            <span className="summary-value">{formatPercent(results.growthRate1 * 100, 2)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Vekstrate metode 2</span>
            <span className="summary-value">{formatPercent(results.growthRate2 * 100, 2)}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Abonnenter siste år</span>
            <span className="summary-value">
              {formatNumber(results.subscribers[results.subscribers.length - 1])}
            </span>
          </div>
        </div>
      </div>

      <div className="card chart-card" id="chart-selvkost">
        <h3 className="card-title">Selvkost per år</h3>
        <SelvkostChart results={results} />
      </div>

      <div className="card chart-card" id="chart-comparison">
        <h3 className="card-title">Sammenligning av utjevningsmetoder</h3>
        <ComparisonChart results={results} />
      </div>

      <div className="card chart-card" id="chart-fund">
        <h3 className="card-title">Selvkostfond-balanse (metode 2)</h3>
        <FundChart results={results} />
      </div>

      <div className="card readonly-card">
        <h3 className="card-title">Gebyrsammenligning — faste kroner</h3>
        <div className="data-table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th className="row-label-cell">Metode</th>
                {results.years.map((y) => (
                  <th key={y}>{y}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="row-label-cell">Uten utjevning</td>
                {results.selvkost.map((s) => (
                  <td key={s.year}>{formatNumber(s.feeFixedKroner)} kr</td>
                ))}
              </tr>
              <tr>
                <td className="row-label-cell">Metode 1: Jevn vekst</td>
                {results.leveling1.map((l) => (
                  <td key={l.year}>{formatNumber(l.feeFixedKroner)} kr</td>
                ))}
              </tr>
              <tr>
                <td className="row-label-cell">Metode 2: Med fond</td>
                {results.leveling2.map((l) => (
                  <td key={l.year}>{formatNumber(l.feeFixedKroner)} kr</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
