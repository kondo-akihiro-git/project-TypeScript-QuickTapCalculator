import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { ButtonGrid } from '../components/ButtonGrid';
import { CalculatorDisplay } from '../components/CalculatorDisplay';
import { ManualEntryModal } from '../components/ManualEntryModal';
import { Screen } from '../components/Screen';
import { TextButton } from '../components/TextButton';
import { colors } from '../components/theme';
import { useApp } from '../features/AppContext';
import type { CustomButtonRecord } from '../features/buttons/buttonRepository';
import { parseAmount } from '../utils/decimal';

export default function CalculatorScreen() {
  const { t, settings, buttons, total, lines, canUndo, addEntry, undo, clear } = useApp();
  const [editing, setEditing] = useState(false);
  const [manual, setManual] = useState(false);
  const [showHint, setShowHint] = useState(true);

  const press = useCallback(
    (button: CustomButtonRecord) => {
      if (editing) {
        router.push({ pathname: '/button-editor', params: { id: button.id } });
        return;
      }
      const amount = parseAmount(button.amount);
      if (amount !== null) addEntry({ amount, id: button.id, name: button.name });
      setShowHint(false);
    },
    [editing, addEntry],
  );

  const confirmClear = () =>
    Alert.alert(t('clearConfirm'), undefined, [
      { text: t('cancel'), style: 'cancel' },
      { text: t('clear'), style: 'destructive', onPress: clear },
    ]);

  return (
    <Screen
      title={t('appName')}
      showBack={false}
      actions={
        <View style={styles.headerActions}>
          <TextButton
            label={editing ? t('done') : t('editButtons')}
            variant={editing ? 'primary' : 'plain'}
            onPress={() => setEditing((v) => !v)}
          />
          <TextButton label={t('settings')} onPress={() => router.push('/settings')} />
        </View>
      }
    >
      <CalculatorDisplay label={t('total')} currencyCode={settings.currencyCode} total={total} lines={lines} />
      {showHint && lines.length === 0 && <Text style={styles.hint}>{t('firstRunHint')}</Text>}
      <View style={styles.operations}>
        <TextButton label={t('undo')} onPress={undo} disabled={!canUndo} style={styles.operation} />
        <TextButton label={t('clear')} onPress={confirmClear} disabled={!canUndo} style={styles.operation} />
        <TextButton label={t('manualEntry')} onPress={() => setManual(true)} style={styles.operation} />
      </View>
      <ButtonGrid
        buttons={buttons}
        currencyCode={settings.currencyCode}
        editing={editing}
        editLabel={t('editButton')}
        addLabel={t('addButton')}
        onPress={press}
        onAdd={() => router.push('/button-editor')}
      />
      {manual && <ManualEntryModal onClose={() => setManual(false)} onAdd={(amount) => addEntry({ amount })} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', gap: 8 },
  hint: { marginHorizontal: 16, marginTop: 8, color: colors.muted, fontSize: 15, textAlign: 'center' },
  // 長い訳語は単語の途中で折らず、次の行に送る
  operations: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 12, paddingTop: 10 },
  operation: { flexGrow: 1, paddingHorizontal: 12 },
});
