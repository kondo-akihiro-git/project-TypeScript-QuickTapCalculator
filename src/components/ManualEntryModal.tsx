import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useApp } from '../features/AppContext';
import { isRtl } from '../i18n';
import { Amount, parseAmount } from '../utils/decimal';
import { NumericKeypad, pressKey } from './NumericKeypad';
import { TextButton } from './TextButton';
import { colors } from './theme';

type Props = { onClose: () => void; onAdd: (amount: Amount) => void };

/** 開くたびにマウントするので入力は毎回空から始まる。 */
export function ManualEntryModal({ onClose, onAdd }: Props) {
  const { t, settings } = useApp();
  const [value, setValue] = useState('');
  const amount = parseAmount(value);

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <View style={[styles.backdrop, { direction: isRtl(settings.languageCode) ? 'rtl' : 'ltr' }]}>
        <ScrollView style={styles.sheet} contentContainerStyle={styles.content} bounces={false}>
          <Text accessibilityRole="header" style={styles.title}>
            {t('manualEntry')}
          </Text>
          <Text testID="manual-value" style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
            {`\u2066${settings.currencyCode} ${value || '0'}\u2069`}
          </Text>
          <NumericKeypad onKey={(key) => setValue((v) => pressKey(v, key))} deleteLabel={t('deleteDigit')} />
          <View style={styles.actions}>
            <TextButton icon="close" label={t('cancel')} onPress={onClose} style={styles.action} />
            <TextButton
              icon="plus"
              label={t('add')}
              variant="primary"
              disabled={amount === null}
              onPress={() => {
                if (amount !== null) onAdd(amount);
                onClose();
              }}
              style={styles.action}
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' },
  sheet: { flexGrow: 0, maxHeight: '92%', backgroundColor: colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  content: { padding: 16, paddingBottom: 24, gap: 12, width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'left' },
  value: { fontSize: 40, fontWeight: '800', color: colors.text, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1 },
});
