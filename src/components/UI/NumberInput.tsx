import React, { useState, useCallback } from 'react';
import { parseNorwegianNumber, formatNumber } from '../../utils/formatters';
import './NumberInput.css';

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  suffix?: string;
  decimals?: number;
  min?: number;
  max?: number;
  integer?: boolean;
  error?: string;
  disabled?: boolean;
  compact?: boolean;
  placeholder?: string;
  noFormat?: boolean;
}

export const NumberInput: React.FC<NumberInputProps> = ({
  value,
  onChange,
  label,
  suffix,
  decimals = 0,
  min,
  max,
  integer = false,
  error,
  disabled = false,
  compact = false,
  placeholder,
  noFormat = false,
}) => {
  const fmt = (v: number) =>
    noFormat ? (v !== 0 ? v.toString() : '') : v !== 0 ? formatNumber(v, decimals) : '';

  const [displayValue, setDisplayValue] = useState(() => fmt(value));
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    setDisplayValue(value !== 0 ? value.toString().replace('.', ',') : '');
  }, [value]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    let parsed = parseNorwegianNumber(displayValue);
    if (integer) parsed = Math.round(parsed);
    if (min !== undefined && parsed < min) parsed = min;
    if (max !== undefined && parsed > max) parsed = max;
    onChange(parsed);
    setDisplayValue(noFormat ? (parsed !== 0 ? parsed.toString() : '') : parsed !== 0 ? formatNumber(parsed, decimals) : '');
  }, [displayValue, onChange, integer, min, max, decimals, noFormat]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setDisplayValue(e.target.value);
  }, []);

  React.useEffect(() => {
    if (!isFocused) {
      setDisplayValue(fmt(value));
    }
  }, [value, isFocused, decimals, noFormat]);

  return (
    <div className={`number-input-wrapper ${compact ? 'compact' : ''} ${error ? 'has-error' : ''}`}>
      {label && <label className="number-input-label">{label}</label>}
      <div className="number-input-container">
        <input
          type="text"
          inputMode="decimal"
          className="number-input"
          value={displayValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder={placeholder || '0'}
        />
        {suffix && <span className="number-input-suffix">{suffix}</span>}
      </div>
      {error && <span className="number-input-error">{error}</span>}
    </div>
  );
};
