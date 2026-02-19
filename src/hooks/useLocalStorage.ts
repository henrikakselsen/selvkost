import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, SavedScenario, DEFAULT_APP_STATE } from '../types';

const STORAGE_KEY = 'selvkost-current';
const SCENARIOS_KEY = 'selvkost-scenarios';
const DEBOUNCE_MS = 500;

export function useLocalStorage() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_APP_STATE, ...parsed };
      }
    } catch {
      // ignore
    }
    return DEFAULT_APP_STATE;
  });

  const [scenarios, setScenarios] = useState<SavedScenario[]>(() => {
    try {
      const stored = localStorage.getItem(SCENARIOS_KEY);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return [];
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [state]);

  const updateState = useCallback((updates: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetState = useCallback(() => {
    setState(DEFAULT_APP_STATE);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const saveScenario = useCallback(
    (name: string) => {
      const scenario: SavedScenario = {
        name,
        timestamp: Date.now(),
        state: JSON.parse(JSON.stringify(state)),
      };
      const updated = [...scenarios.filter((s) => s.name !== name), scenario];
      setScenarios(updated);
      localStorage.setItem(SCENARIOS_KEY, JSON.stringify(updated));
    },
    [state, scenarios]
  );

  const loadScenario = useCallback(
    (name: string) => {
      const scenario = scenarios.find((s) => s.name === name);
      if (scenario) {
        setState(scenario.state);
      }
    },
    [scenarios]
  );

  const deleteScenario = useCallback(
    (name: string) => {
      const updated = scenarios.filter((s) => s.name !== name);
      setScenarios(updated);
      localStorage.setItem(SCENARIOS_KEY, JSON.stringify(updated));
    },
    [scenarios]
  );

  return {
    state,
    setState,
    updateState,
    resetState,
    scenarios,
    saveScenario,
    loadScenario,
    deleteScenario,
  };
}
