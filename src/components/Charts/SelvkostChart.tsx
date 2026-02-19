import React from 'react';
import {
  ComposedChart,
  Bar,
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

export const SelvkostChart: React.FC<Props> = ({ results }) => {
  const data = results.selvkost.map((s) => ({
    year: s.year,
    selvkost: s.totalSelvkost,
    gebyr: s.feePerSubscriber,
  }));

  return (
    <ResponsiveContainer width="100%" height={380}>
      <ComposedChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#d5dff0" />
        <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#4a5a73' }} />
        <YAxis
          yAxisId="left"
          tick={{ fontSize: 11, fill: '#4a5a73' }}
          tickFormatter={(v) => formatNumber(v / 1000000) + ' mill'}
          label={{
            value: 'Selvkost (kr)',
            angle: -90,
            position: 'insideLeft',
            style: { fontSize: 12, fill: '#4a5a73' },
          }}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 11, fill: '#4a5a73' }}
          tickFormatter={(v) => formatNumber(v)}
          label={{
            value: 'Gebyr/abonnent (kr)',
            angle: 90,
            position: 'insideRight',
            style: { fontSize: 12, fill: '#4a5a73' },
          }}
        />
        <Tooltip
          formatter={(value, name) => [
            formatNumber(Math.round(Number(value ?? 0))) + ' kr',
            name === 'selvkost' ? 'Total selvkost' : 'Gebyr per abonnent',
          ]}
          labelStyle={{ fontWeight: 700 }}
        />
        <Legend
          formatter={(value) =>
            value === 'selvkost' ? 'Total selvkost' : 'Gebyr per abonnent'
          }
        />
        <Bar yAxisId="left" dataKey="selvkost" fill="#0A2351" radius={[4, 4, 0, 0]} />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="gebyr"
          stroke="#F5A63A"
          strokeWidth={3}
          dot={{ fill: '#F5A63A', r: 4 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};
