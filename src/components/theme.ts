import type { ButtonColor } from '../features/buttons/buttonRepository';
import type { TranslationKey } from '../i18n';

export const colors = {
  background: '#F3F4F6',
  surface: '#FFFFFF',
  text: '#111827',
  muted: '#4B5563',
  border: '#D1D5DB',
  primary: '#1D4ED8',
  danger: '#B91C1C',
};

/** 色相順。淡い背景+黒文字にして、濃い色の保存(青)・削除(赤)ボタンと区別する。 */
export const buttonColors: Record<ButtonColor, string> = {
  red: '#FECACA',
  orange: '#FED7AA',
  amber: '#FCD34D',
  yellow: '#FEF08A',
  lime: '#D9F99D',
  green: '#BBF7D0',
  teal: '#99F6E4',
  cyan: '#BAE6FD',
  blue: '#C7D2FE',
  purple: '#E9D5FF',
  pink: '#FBCFE8',
  gray: '#E5E7EB',
};

export const colorLabels: Record<ButtonColor, TranslationKey> = {
  red: 'colorRed',
  orange: 'colorOrange',
  amber: 'colorAmber',
  yellow: 'colorYellow',
  lime: 'colorLime',
  green: 'colorGreen',
  teal: 'colorTeal',
  cyan: 'colorCyan',
  blue: 'colorBlue',
  purple: 'colorPurple',
  pink: 'colorPink',
  gray: 'colorGray',
};
