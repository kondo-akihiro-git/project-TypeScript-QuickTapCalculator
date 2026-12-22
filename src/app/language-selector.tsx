import { router } from 'expo-router';
import { Pressable, SectionList, StyleSheet, Text } from 'react-native';

import { Screen } from '../components/Screen';
import { colors } from '../components/theme';
import { useApp } from '../features/AppContext';
import { LANGUAGE_NAMES, LANGUAGE_SECTIONS } from '../i18n';

/** 通貨の選択画面と同じ「見出し付きの一覧から1つ選んで戻る」形。 */
export default function LanguageSelectorScreen() {
  const { t, settings, updateSetting } = useApp();

  return (
    <Screen title={t('language')}>
      <SectionList
        sections={LANGUAGE_SECTIONS.map(({ title, codes }) => ({ title, data: codes }))}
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
              <Text style={styles.name}>{`${selected ? '✓ ' : ''}${LANGUAGE_NAMES[item]}`}</Text>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 14, fontWeight: '700', color: colors.muted, backgroundColor: colors.background, paddingHorizontal: 16, paddingVertical: 6, textAlign: 'left' },
  row: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 16, backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  name: { fontSize: 18, fontWeight: '600', color: colors.text, textAlign: 'left' },
});
