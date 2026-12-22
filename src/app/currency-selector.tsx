import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '../components/Screen';
import { colors } from '../components/theme';
import { useApp } from '../features/AppContext';
import { CURRENCY_GROUPS, regionNames, searchCurrencies } from '../utils/currencies';

const HEADINGS = { africa: 'regionAfrica', sea: 'regionSea', popular: 'regionPopular', other: 'regionOther' } as const;

export default function CurrencySelectorScreen() {
  const { t, settings, updateSetting } = useApp();
  const [query, setQuery] = useState('');
  const language = settings.languageCode;
  const sections = useMemo(() => {
    const found = searchCurrencies(query, language);
    return CURRENCY_GROUPS.map((group) => ({ group, data: found.filter((c) => c.group === group) })).filter((s) => s.data.length);
  }, [query, language]);

  return (
    <Screen title={t('currency')}>
      <TextInput
        accessibilityLabel={t('searchCurrency')}
        placeholder={t('searchCurrency')}
        placeholderTextColor={colors.muted}
        style={styles.search}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />
      <SectionList
        sections={sections}
        renderSectionHeader={({ section }) => (
          <Text accessibilityRole="header" style={styles.section}>{t(HEADINGS[section.group])}</Text>
        )}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        extraData={settings.currencyCode}
        ListEmptyComponent={<Text style={styles.empty}>{t('noResults')}</Text>}
        renderItem={({ item }) => {
          const selected = item.code === settings.currencyCode;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              android_ripple={{ color: '#00000022' }}
              onPress={async () => {
                router.back();
                await updateSetting('currencyCode', item.code);
              }}
              style={styles.row}
            >
              <View style={styles.info}>
                <Text style={styles.name}>{`${item.code} – ${item.names[language]}`}</Text>
                <Text style={styles.regions} numberOfLines={2}>
                  {regionNames(item, language).join(', ')}
                </Text>
              </View>
              {selected && <MaterialCommunityIcons name="check" size={22} color={colors.text} />}
              <Text style={styles.symbol}>{item.symbol}</Text>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { minHeight: 52, marginHorizontal: 12, marginBottom: 8, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, fontSize: 17 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: colors.text, textAlign: 'left' },
  regions: { fontSize: 13, color: colors.muted, textAlign: 'left' },
  symbol: { fontSize: 18, color: colors.text },
  section: { fontSize: 14, fontWeight: '700', color: colors.muted, backgroundColor: colors.background, paddingHorizontal: 16, paddingVertical: 6, textAlign: 'left' },
  empty: { padding: 24, textAlign: 'center', color: colors.muted },
});
