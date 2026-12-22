import { Amount, ZERO } from '../../utils/decimal';
import type { CalculatorAction, CalculatorState, Line } from './calculatorTypes';

export const initialCalculator: CalculatorState = { history: [] };

export function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case 'add':
      return action.entry.amount > ZERO ? { history: [...state.history, action.entry] } : state;
    case 'undo':
      return state.history.length ? { history: state.history.slice(0, -1) } : state;
    case 'clear':
      return initialCalculator;
  }
}

export function total(state: CalculatorState): Amount {
  return state.history.reduce((sum, entry) => sum + entry.amount, ZERO);
}

/** 「何が何個か」。最初に押した順に並べる。名前や値段を変えた後の分は別の行になる。 */
export function breakdown(state: CalculatorState): Line[] {
  const lines = new Map<string, Line>();
  for (const entry of state.history) {
    const key = `${entry.id ?? ''}|${entry.name ?? ''}|${entry.amount}`;
    const line = lines.get(key);
    lines.set(key, { ...entry, key, count: (line?.count ?? 0) + 1 });
  }
  return [...lines.values()];
}
