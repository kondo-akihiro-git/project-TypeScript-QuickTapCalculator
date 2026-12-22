import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { CustomButtonRecord } from '../features/buttons/buttonRepository';
import { formatNumber } from '../utils/currencyFormatter';
import { parseAmount, ZERO } from '../utils/decimal';
import { buttonColors, colors } from './theme';

type Props = { button: CustomButtonRecord; currencyCode: string; editing: boolean; editLabel: string; onPress: (button: CustomButtonRecord) => void };

/** 名前を一番大きく、金額は次に、通貨コードは小さく表示する。 */
export const CustomButton = memo(function CustomButton({ button, currencyCode, editing, editLabel, onPress }: Props) {
  const number = formatNumber(parseAmount(button.amount) ?? ZERO, currencyCode);
  const spoken = `${button.name}, ${currencyCode} ${number}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={editing ? `${editLabel}: ${spoken}` : spoken}
      onPress={() => onPress(button)}
      android_ripple={{ color: '#00000022' }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: buttonColors[button.color] ?? buttonColors.blue },
        editing && styles.editing,
        pressed && styles.pressed,
      ]}
    >
      {editing && <MaterialCommunityIcons name="pencil" size={20} color={colors.text} />}
      <Text style={styles.name} numberOfLines={2}>
        {button.name}
      </Text>
      <Text style={styles.price} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>
        <Text style={styles.code}>{`\u2066${currencyCode} `}</Text>
        {`${number}\u2069`}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  button: { flex: 1, minHeight: 92, borderRadius: 16, padding: 10, alignItems: 'center', justifyContent: 'center' },
  editing: { borderWidth: 3, borderColor: colors.text, borderStyle: 'dashed' },
  pressed: { opacity: 0.6, transform: [{ scale: 0.97 }] },
  name: { color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  price: { color: colors.text, fontSize: 18, fontWeight: '600', textAlign: 'center' },
  code: { fontSize: 12, fontWeight: '400' },
});
