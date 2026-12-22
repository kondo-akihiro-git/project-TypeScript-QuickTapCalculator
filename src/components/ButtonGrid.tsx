import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { CustomButtonRecord } from '../features/buttons/buttonRepository';
import { CustomButton } from './CustomButton';
import { TextButton } from './TextButton';

type Props = {
  buttons: CustomButtonRecord[];
  currencyCode: string;
  editing: boolean;
  editLabel: string;
  addLabel: string;
  onPress: (button: CustomButtonRecord) => void;
  onAdd: () => void;
};

export function columnsFor(width: number): number {
  return width >= 900 ? 4 : width >= 600 ? 3 : 2;
}

export function ButtonGrid({ buttons, currencyCode, editing, editLabel, addLabel, onPress, onAdd }: Props) {
  const columns = columnsFor(useWindowDimensions().width);
  // 最後の行のボタンが横に伸びないように空白で埋める
  const blanks = (columns - (buttons.length % columns)) % columns;
  const items: (CustomButtonRecord | null)[] = [...buttons, ...Array<null>(blanks).fill(null)];

  return (
    <FlatList
      key={columns}
      data={items}
      numColumns={columns}
      keyExtractor={(item, index) => item?.id ?? `blank-${index}`}
      extraData={`${currencyCode}:${editing}:${editLabel}`}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      renderItem={({ item }) =>
        item ? (
          <CustomButton button={item} currencyCode={currencyCode} editing={editing} editLabel={editLabel} onPress={onPress} />
        ) : (
          <View style={styles.blank} />
        )
      }
      // 追加ボタンは品物の管理中(と、品物が0件のとき)だけ出す
      ListHeaderComponent={editing || buttons.length === 0 ? <TextButton icon="plus" label={addLabel} variant="primary" onPress={onAdd} /> : undefined}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 12, gap: 10 },
  row: { gap: 10 },
  blank: { flex: 1 },
});
