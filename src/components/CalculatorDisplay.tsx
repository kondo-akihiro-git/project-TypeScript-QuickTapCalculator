import { useEffect, useRef } from 'react';
import { ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';

import type { Line } from '../features/calculator/calculatorTypes';
import { formatNumber } from '../utils/currencyFormatter';
import { colors } from './theme';

type Props = { label: string; currencyCode: string; total: bigint; lines: Line[]; hint: string };

const ROW = 32;
const COLUMNS = 2;
const VISIBLE_ROWS = 3;

/** 合計と「何が何個か」。明細エリアは高さ固定にして、下の品物ボタンが動かないようにする。 */
export function CalculatorDisplay({ label, currencyCode, total, lines, hint }: Props) {
  const list = useRef<ScrollViewInstance>(null);
  const counts = useRef(new Map<string, number>());

  // 直前に数が変わった品物が見える位置へ動かす
  useEffect(() => {
    const changed = lines.findIndex((line) => counts.current.get(line.key) !== line.count);
    counts.current = new Map(lines.map((line) => [line.key, line.count]));
    if (changed >= 0) {
      const row = Math.floor(changed / COLUMNS);
      list.current?.scrollTo({ y: Math.max(0, row - VISIBLE_ROWS + 1) * ROW, animated: false });
    }
  }, [lines]);

  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      {/* 桁数が増えても1行に収める */}
      <Text testID="total" accessibilityLiveRegion="polite" style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.3}>
        <Text style={styles.code}>{`\u2066${currencyCode} `}</Text>
        {`${formatNumber(total, currencyCode)}\u2069`}
      </Text>
      <ScrollView ref={list} style={styles.lines} contentContainerStyle={styles.cells} nestedScrollEnabled>
        {lines.length === 0 && <Text style={styles.hint}>{hint}</Text>}
        {lines.map((line) => {
          const name = line.name ?? formatNumber(line.amount, currencyCode);
          const sum = formatNumber(line.amount * BigInt(line.count), currencyCode);
          return (
            <View key={line.key} style={styles.cell} accessible accessibilityLabel={`${name} × ${line.count}, ${sum}`}>
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
              <Text style={styles.count}>{`× ${line.count}`}</Text>
              <Text style={styles.sum} numberOfLines={1}>{`\u2066${sum}\u2069`}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: 16, marginHorizontal: 12, paddingHorizontal: 16, paddingVertical: 10 },
  label: { fontSize: 14, color: colors.muted, textAlign: 'left' },
  value: { height: 64, fontSize: 52, fontWeight: '800', color: colors.text, textAlign: 'center', fontVariant: ['tabular-nums'] },
  code: { fontSize: 20, fontWeight: '600', color: colors.muted },
  lines: { flexGrow: 0, height: ROW * VISIBLE_ROWS, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 4 },
  cells: { flexDirection: 'row', flexWrap: 'wrap' },
  hint: { width: '100%', paddingTop: 8, color: colors.muted, fontSize: 15, textAlign: 'center' },
  cell: { width: '50%', height: ROW, flexDirection: 'row', alignItems: 'center', gap: 4, paddingEnd: 10 },
  name: { flexShrink: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  count: { fontSize: 17, fontWeight: '800', color: colors.text },
  sum: { flexGrow: 1, fontSize: 12, color: colors.muted, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
