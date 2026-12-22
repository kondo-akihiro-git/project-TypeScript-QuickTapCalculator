import Constants from 'expo-constants';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { Screen } from '../components/Screen';
import { colors } from '../components/theme';
import { useApp } from '../features/AppContext';
import type { TranslationKey } from '../i18n';

const PAGES: Record<string, [title: TranslationKey, body: TranslationKey]> = {
  about: ['about', 'aboutBody'],
  privacy: ['privacyPolicy', 'privacyBody'],
  terms: ['termsOfUse', 'termsBody'],
};

/** About / Privacy Policy / Terms of Use(端末内の文面なのでオフラインで読める) */
export default function InfoScreen() {
  const { t } = useApp();
  const { page = 'about' } = useLocalSearchParams<{ page?: string }>();
  const [title, body] = PAGES[page] ?? PAGES.about;

  return (
    <Screen title={t(title)}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.body}>{t(body, { version: Constants.expoConfig?.version ?? '' })}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, width: '100%', maxWidth: 600, alignSelf: 'center' },
  body: { fontSize: 16, lineHeight: 24, color: colors.text, textAlign: 'left' },
});
