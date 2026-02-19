import React from 'react';
import './ReadOnlyField.css';

interface ReadOnlyFieldProps {
  label?: string;
  value: string;
  compact?: boolean;
}

export const ReadOnlyField: React.FC<ReadOnlyFieldProps> = ({ label, value, compact = false }) => {
  return (
    <div className={`readonly-field ${compact ? 'compact' : ''}`}>
      {label && <label className="readonly-label">{label}</label>}
      <div className="readonly-value">{value}</div>
    </div>
  );
};
