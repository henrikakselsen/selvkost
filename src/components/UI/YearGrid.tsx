import React from 'react';
import { NumberInput } from './NumberInput';
import { ReadOnlyField } from './ReadOnlyField';
import { formatNumber } from '../../utils/formatters';
import './YearGrid.css';

interface YearGridProps {
  years: number[];
  label: string;
  values: { [year: number]: number };
  onChange: (year: number, value: number) => void;
  readOnly?: boolean;
  readOnlyValues?: number[];
  suffix?: string;
  decimals?: number;
  integer?: boolean;
}

export const YearGrid: React.FC<YearGridProps> = ({
  years,
  label,
  values,
  onChange,
  readOnly = false,
  readOnlyValues,
  suffix,
  decimals = 0,
  integer = true,
}) => {
  return (
    <div className="year-grid">
      <div className="year-grid-label">{label}</div>
      <div className="year-grid-scroll">
        <div className="year-grid-row">
          {years.map((year, i) => (
            <div key={year} className="year-grid-cell">
              <div className="year-grid-header">{year}</div>
              {readOnly ? (
                <ReadOnlyField
                  value={
                    readOnlyValues
                      ? formatNumber(readOnlyValues[i], decimals) + (suffix ? ` ${suffix}` : '')
                      : formatNumber(values[year] || 0, decimals) + (suffix ? ` ${suffix}` : '')
                  }
                  compact
                />
              ) : (
                <NumberInput
                  value={values[year] || 0}
                  onChange={(v) => onChange(year, v)}
                  suffix={suffix}
                  decimals={decimals}
                  integer={integer}
                  compact
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
