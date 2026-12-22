import type { Database } from '../../database/database';
import { parseAmount, toDecimalString } from '../../utils/decimal';
import { Entitlements, FREE_ENTITLEMENTS } from '../entitlements';
import { BUTTON_COLORS, ButtonColor, insertButton, listButtons, updateButton } from './buttonRepository';

export const MAX_NAME_LENGTH = 20;

export type ButtonInput = { name: string; amount: string; color: ButtonColor };
export type ButtonErrors = { name?: 'errorNameRequired' | 'errorNameTooLong'; amount?: 'errorAmount' };

type Validated = { ok: true; value: ButtonInput } | { ok: false; errors: ButtonErrors };

export function validateButton(input: ButtonInput): Validated {
  const name = input.name.trim();
  const amount = parseAmount(input.amount);
  const errors: ButtonErrors = {};
  if (!name) errors.name = 'errorNameRequired';
  else if ([...name].length > MAX_NAME_LENGTH) errors.name = 'errorNameTooLong';
  if (amount === null) errors.amount = 'errorAmount';
  if (errors.name || errors.amount) return { ok: false, errors };
  const color = BUTTON_COLORS.includes(input.color) ? input.color : 'blue';
  return { ok: true, value: { name, amount: toDecimalString(amount!), color } };
}

const newId = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 3) | 8).toString(16);
  });

/** id があれば更新、なければ追加。 */
export async function saveButton(
  db: Database,
  input: ButtonInput,
  id?: string,
  entitlements: Entitlements = FREE_ENTITLEMENTS,
): Promise<ButtonErrors | null> {
  const result = validateButton(input);
  if (!result.ok) return result.errors;
  const now = new Date().toISOString();
  if (id) {
    await updateButton(db, { id, ...result.value }, now);
  } else if ((await listButtons(db)).length < entitlements.maxButtons) {
    await insertButton(db, { id: newId(), ...result.value }, now);
  }
  return null;
}
