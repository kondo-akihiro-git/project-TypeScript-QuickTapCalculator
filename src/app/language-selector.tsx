import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, TextInput } from 'react-native';

import { Screen } from '../components/Screen';
import { colors } from '../components/theme';
import { useApp } from '../features/AppContext';
import { LANGUAGE_NAMES, LANGUAGE_SECTIONS, matchesLanguage } from '../i18n';

/** 通貨の選択画面と同じ「見出し付きの一覧から1つ選んで戻る」形。 */
export default function LanguageSelectorScreen() {
  const { t, settings, updateSetting } = useApp();

  const [query, setQuery] = useState('');
  const sections = LANGUAGE_SECTIONS.map(({ title, codes }) => ({
    title,
    data: codes.filter((code) => matchesLanguage(code, query)),
  })).filter((s) => s.data.length);

  return (
    <Screen title={t('language')}>
      <TextInput
        accessibilityLabel={t('searchLanguage')}
        placeholder={t('searchLanguage')}
        placeholderTextColor={colors.muted}
        style={styles.search}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />
      <SectionList
        sections={sections}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>{t('noResults')}</Text>}
        keyExtractor={(code) => code}
        initialNumToRender={20}
        renderSectionHeader={({ section }) =>
          section.title ? (
            <Text accessibilityRole="header" style={styles.section}>
              {t(section.title)}
            </Text>
          ) : null
        }
        renderItem={({ item }) => {
          const selected = item === settings.languageCode;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              android_ripple={{ color: '#00000022' }}
              onPress={async () => {
                router.back();
                await updateSetting('languageCode', item);
              }}
              style={styles.row}
            >
              <Text style={styles.name}>{LANGUAGE_NAMES[item]}</Text>
              {selected && <MaterialCommunityIcons name="check" size={22} color={colors.text} />}
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { minHeight: 52, marginHorizontal: 12, marginBottom: 8, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, fontSize: 17 },
  empty: { padding: 24, textAlign: 'center', color: colors.muted },
  section: { fontSize: 14, fontWeight: '700', color: colors.muted, backgroundColor: colors.background, paddingHorizontal: 16, paddingVertical: 6, textAlign: 'left' },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  name: { flex: 1, fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'left' },
});
