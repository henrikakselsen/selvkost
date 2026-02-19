import { useMemo } from 'react';
import { AppState, CalculationResults } from '../types';
import { computeAll } from '../utils/calculations';

export function useCalculations(state: AppState, hasErrors: boolean): CalculationResults | null {
  return useMemo(() => {
    if (hasErrors) return null;
    try {
      return computeAll(state);
    } catch {
      return null;
    }
  }, [state, hasErrors]);
}
