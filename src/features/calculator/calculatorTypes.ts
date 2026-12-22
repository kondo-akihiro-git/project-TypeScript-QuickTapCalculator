import type { Amount } from '../../utils/decimal';

/** id と name が無いものは手入力。 */
export type Entry = { amount: Amount; id?: string; name?: string };

/** 操作履歴はメモリ上だけで持つ(仕様9.3)。 */
export type CalculatorState = { history: readonly Entry[] };

export type CalculatorAction = { type: 'add'; entry: Entry } | { type: 'undo' } | { type: 'clear' };

export type Line = Entry & { key: string; count: number };
