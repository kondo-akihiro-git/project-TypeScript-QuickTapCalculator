import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '../components/Screen';
import { TextButton } from '../components/TextButton';
import { buttonColors, colorLabels, colors } from '../components/theme';
import { useApp } from '../features/AppContext';
import { BUTTON_COLORS, ButtonColor } from '../features/buttons/buttonRepository';
import { ButtonErrors, MAX_NAME_LENGTH } from '../features/buttons/buttonService';

export default function ButtonEditorScreen() {
  const { t, buttons, save, remove } = useApp();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = buttons.find((b) => b.id === id);
  const [name, setName] = useState(existing?.name ?? '');
  const [amount, setAmount] = useState(existing?.amount ?? '');
  // 新しい品物には、まだ使っていない色を最初に選ぶ
  const others = buttons.filter((b) => b.id !== existing?.id);
  const [color, setColor] = useState<ButtonColor>(
    () => existing?.color ?? BUTTON_COLORS.find((c) => !others.some((b) => b.color === c)) ?? 'blue',
  );
  const [errors, setErrors] = useState<ButtonErrors>({});
  // 保存ボタンの連打で二重登録しない
  const busy = useRef(false);

  const submit = async () => {
    if (busy.current) return;
    busy.current = true;
    const result = await save({ name, amount, color }, existing?.id);
    if (result) {
      busy.current = false;
      setErrors(result);
    } else {
      router.back();
    }
  };

  const confirmDelete = () =>
    existing &&
    Alert.alert(t('deleteConfirm', { name: existing.name }), undefined, [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          router.back();
          await remove(existing.id);
        },
      },
    ]);

  return (
    <Screen title={id ? t('editButton') : t('newButton')}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>{t('buttonName')}</Text>
          <TextInput
            accessibilityLabel={t('buttonName')}
            style={styles.input}
            value={name}
            onChangeText={setName}
            maxLength={MAX_NAME_LENGTH}
          />
          {errors.name && <Text style={styles.error} accessibilityRole="alert">{t(errors.name)}</Text>}

          <Text style={styles.label}>{t('amount')}</Text>
          <TextInput
            accessibilityLabel={t('amount')}
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            maxLength={17}
          />
          {errors.amount && <Text style={styles.error} accessibilityRole="alert">{t(errors.amount)}</Text>}

          <Text style={styles.label}>{t('buttonColor')}</Text>
          <View style={styles.swatches} accessibilityRole="radiogroup">
            {BUTTON_COLORS.map((c) => {
              // この色を使っている品物の名前を色の上に出す
              const used = others.filter((b) => b.color === c).map((b) => b.name).join(', ');
              return (
                <Pressable
                  key={c}
                  accessibilityRole="radio"
                  accessibilityLabel={used ? `${t(colorLabels[c])}: ${used}` : t(colorLabels[c])}
                  accessibilityState={{ checked: c === color }}
                  onPress={() => setColor(c)}
                  style={[styles.swatch, { backgroundColor: buttonColors[c] }, c === color && styles.selected]}
                >
                  {c === color && <MaterialCommunityIcons name="check" size={22} color={colors.text} />}
                  {!!used && (
                    <Text style={styles.used} numberOfLines={2}>
                      {used}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          <TextButton icon="check" label={t('save')} variant="primary" onPress={submit} />
          {existing && <TextButton icon="trash-can-outline" label={t('delete')} variant="danger" onPress={confirmDelete} style={styles.delete} />}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { padding: 16, gap: 8, width: '100%', maxWidth: 600, alignSelf: 'center' },
  label: { fontSize: 16, fontWeight: '600', color: colors.text, marginTop: 8, textAlign: 'left' },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: 14,
    fontSize: 20,
  },
  error: { color: colors.danger, fontSize: 14, textAlign: 'left' },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  swatch: { flexGrow: 1, flexBasis: '22%', minHeight: 60, padding: 2, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  selected: { borderColor: colors.text },
  used: { color: colors.text, fontSize: 12, textAlign: 'center' },
  delete: { marginTop: 24 },
});
