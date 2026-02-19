import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { CalculationResults } from '../../types';
import { formatNumber } from '../../utils/formatters';

interface Props {
  results: CalculationResults;
}

export const FundChart: React.FC<Props> = ({ results }) => {
  const data = results.leveling2.map((l) => ({
    year: l.year,
    balanse: l.fundOutBalance,
  }));

  return (
    <ResponsiveContainer width="100%" height={380}>
      <BarChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#d5dff0" />
        <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#4a5a73' }} />
        <YAxis
          tick={{ fontSize: 11, fill: '#4a5a73' }}
          tickFormatter={(v) => formatNumber(v / 1000000) + ' mill'}
          label={{
            value: 'Fondbalanse (kr)',
            angle: -90,
            position: 'insideLeft',
            style: { fontSize: 12, fill: '#4a5a73' },
          }}
        />
        <Tooltip
          formatter={(value) => [formatNumber(Math.round(Number(value ?? 0))) + ' kr', 'Fondbalanse']}
          labelStyle={{ fontWeight: 700 }}
        />
        <Bar dataKey="balanse" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={entry.balanse >= 0 ? '#0A2351' : '#d32f2f'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};
