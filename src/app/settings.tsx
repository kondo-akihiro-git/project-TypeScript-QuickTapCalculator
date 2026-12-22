import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { Screen } from '../components/Screen';
import { colors } from '../components/theme';
import { useApp } from '../features/AppContext';
import { LANGUAGE_NAMES } from '../i18n';
import { findCurrency } from '../utils/currencies';

export default function SettingsScreen() {
  const { t, settings } = useApp();
  const currency = findCurrency(settings.currencyCode);

  const link = (label: string, onPress: () => void, detail?: string) => (
    <Pressable accessibilityRole="button" onPress={onPress} android_ripple={{ color: '#00000022' }} style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {detail && <Text style={styles.detail}>{detail}</Text>}
    </Pressable>
  );

  return (
    <Screen title={t('settings')}>
      <ScrollView contentContainerStyle={styles.content}>
        {link(t('currency'), () => router.push('/currency-selector'), `${currency.code} – ${currency.names[settings.languageCode]}`)}

        {link(t('language'), () => router.push('/language-selector'), LANGUAGE_NAMES[settings.languageCode])}
        {link(t('about'), () => router.push({ pathname: '/info', params: { page: 'about' } }))}
        {link(t('privacyPolicy'), () => router.push({ pathname: '/info', params: { page: 'privacy' } }))}
        {link(t('termsOfUse'), () => router.push({ pathname: '/info', params: { page: 'terms' } }))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 12, gap: 8, width: '100%', maxWidth: 600, alignSelf: 'center' },
  row: {
    minHeight: 56,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: { fontSize: 17, color: colors.text, flexShrink: 1 },
  detail: { fontSize: 15, color: colors.muted, flexShrink: 1 },
});
