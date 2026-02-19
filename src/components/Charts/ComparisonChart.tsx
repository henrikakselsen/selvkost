import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { CalculationResults } from '../../types';
import { formatNumber } from '../../utils/formatters';

interface Props {
  results: CalculationResults;
}

export const ComparisonChart: React.FC<Props> = ({ results }) => {
  const data = results.years.map((year, i) => ({
    year,
    utenUtjevning: results.selvkost[i].feeFixedKroner,
    metode1: results.leveling1[i].feeFixedKroner,
    metode2: results.leveling2[i].feeFixedKroner,
  }));

  return (
    <ResponsiveContainer width="100%" height={380}>
      <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#d5dff0" />
        <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#4a5a73' }} />
        <YAxis
          tick={{ fontSize: 11, fill: '#4a5a73' }}
          tickFormatter={(v) => formatNumber(v)}
          label={{
            value: 'Gebyr faste kroner (kr)',
            angle: -90,
            position: 'insideLeft',
            style: { fontSize: 12, fill: '#4a5a73' },
          }}
        />
        <Tooltip
          formatter={(value, name) => {
            const labels: Record<string, string> = {
              utenUtjevning: 'Uten utjevning',
              metode1: 'Metode 1: Jevn vekst',
              metode2: 'Metode 2: Med fond',
            };
            const key = String(name ?? '');
            return [formatNumber(Math.round(Number(value ?? 0))) + ' kr', labels[key] || key];
          }}
          labelStyle={{ fontWeight: 700 }}
        />
        <Legend
          formatter={(value) => {
            const labels: Record<string, string> = {
              utenUtjevning: 'Uten utjevning',
              metode1: 'Metode 1: Jevn vekst',
              metode2: 'Metode 2: Med fond',
            };
            return labels[value] || value;
          }}
        />
        <Line
          type="monotone"
          dataKey="utenUtjevning"
          stroke="#0A2351"
          strokeWidth={2}
          dot={{ fill: '#0A2351', r: 3 }}
        />
        <Line
          type="monotone"
          dataKey="metode1"
          stroke="#F5A63A"
          strokeWidth={2}
          dot={{ fill: '#F5A63A', r: 3 }}
        />
        <Line
          type="monotone"
          dataKey="metode2"
          stroke="#5B9BD5"
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={{ fill: '#5B9BD5', r: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
