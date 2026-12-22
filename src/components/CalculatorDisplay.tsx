import { useRef } from 'react';
import { ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';

import type { Line } from '../features/calculator/calculatorTypes';
import { formatNumber } from '../utils/currencyFormatter';
import { colors } from './theme';

type Props = { label: string; currencyCode: string; total: bigint; lines: Line[] };

/** 合計と「何が何個か」。内訳はそのまま読み上げてお客さんに説明できる形にする。 */
export function CalculatorDisplay({ label, currencyCode, total, lines }: Props) {
  const list = useRef<ScrollViewInstance>(null);
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      {/* 桁数が増えても1行に収める */}
      <Text testID="total" accessibilityLiveRegion="polite" style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.3}>
        <Text style={styles.code}>{`\u2066${currencyCode} `}</Text>
        {`${formatNumber(total, currencyCode)}\u2069`}
      </Text>
      {lines.length > 0 && (
        <ScrollView ref={list} style={styles.lines} onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}>
          {lines.map((line) => (
            <View key={line.key} style={styles.line}>
              <Text style={styles.name}>{`${line.name ?? '123'} × ${line.count}`}</Text>
              <Text style={styles.sum}>{`\u2066${formatNumber(line.amount * BigInt(line.count), currencyCode)}\u2069`}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: 16, marginHorizontal: 12, paddingHorizontal: 16, paddingVertical: 10 },
  label: { fontSize: 14, color: colors.muted, textAlign: 'left' },
  value: { fontSize: 52, fontWeight: '800', color: colors.text, textAlign: 'center', fontVariant: ['tabular-nums'] },
  code: { fontSize: 20, fontWeight: '600', color: colors.muted },
  lines: { maxHeight: 108, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 4, paddingTop: 4 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 2 },
  name: { flex: 1, fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'left' },
  sum: { fontSize: 16, color: colors.muted, fontVariant: ['tabular-nums'] },
});
