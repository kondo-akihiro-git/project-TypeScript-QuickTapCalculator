import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MAX_INTEGER_DIGITS, SCALE_DIGITS } from '../utils/decimal';
import { colors } from './theme';

const ROWS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', '⌫']];

/** キー入力を反映する。桁数の上限を超える入力と2個目の小数点は無視する。 */
export function pressKey(value: string, key: string): string {
  if (key === '⌫') return value.slice(0, -1);
  if (key === '.') return value.includes('.') ? value : `${value || '0'}.`;
  if (value === '0') return key;
  const [integer, fraction] = `${value}${key}`.split('.');
  if (integer.length > MAX_INTEGER_DIGITS || (fraction?.length ?? 0) > SCALE_DIGITS) return value;
  return value + key;
}

export function NumericKeypad({ onKey, deleteLabel }: { onKey: (key: string) => void; deleteLabel: string }) {
  return (
    // 電卓のテンキー配列はRTL言語でも左から右
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row[0]} style={styles.row}>
          {row.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === '⌫' ? deleteLabel : key}
              onPress={() => onKey(key)}
              android_ripple={{ color: '#00000022' }}
              style={({ pressed }) => [styles.key, pressed && styles.pressed]}
            >
              {key === '⌫' ? (
                <MaterialCommunityIcons name="backspace-outline" size={28} color={colors.text} />
              ) : (
                <Text style={styles.label}>{key}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: 8, direction: 'ltr' },
  row: { flexDirection: 'row', gap: 8 },
  key: { flex: 1, minHeight: 56, borderRadius: 12, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  label: { fontSize: 26, fontWeight: '600', color: colors.text },
});
