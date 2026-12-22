import type { Database } from '../../database/database';

export const BUTTON_COLORS = ['red', 'orange', 'amber', 'yellow', 'lime', 'green', 'teal', 'cyan', 'blue', 'purple', 'pink', 'gray'] as const;
export type ButtonColor = (typeof BUTTON_COLORS)[number];

export type CustomButtonRecord = { id: string; name: string; amount: string; color: ButtonColor };

export function listButtons(db: Database): Promise<CustomButtonRecord[]> {
  return db.all<CustomButtonRecord>(
    'SELECT id, name, amount, color FROM custom_buttons ORDER BY sort_order, created_at',
  );
}

export function insertButton(db: Database, button: CustomButtonRecord, now: string): Promise<void> {
  return db.run(
    `INSERT INTO custom_buttons (id, name, amount, color, sort_order, created_at, updated_at)
     SELECT ?, ?, ?, ?, COALESCE(MAX(sort_order), -1) + 1, ?, ? FROM custom_buttons`,
    button.id, button.name, button.amount, button.color, now, now,
  );
}

export function updateButton(db: Database, button: CustomButtonRecord, now: string): Promise<void> {
  return db.run(
    'UPDATE custom_buttons SET name = ?, amount = ?, color = ?, updated_at = ? WHERE id = ?',
    button.name, button.amount, button.color, now, button.id,
  );
}

export function deleteButton(db: Database, id: string): Promise<void> {
  return db.run('DELETE FROM custom_buttons WHERE id = ?', id);
}
