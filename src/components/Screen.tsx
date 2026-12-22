import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../features/AppContext';
import { isRtl } from '../i18n';
import { TextButton } from './TextButton';
import { colors } from './theme';

type Props = { title: string; children: ReactNode; showBack?: boolean; actions?: ReactNode };

/** 全画面共通の枠。direction を指定するので言語を切り替えると再起動なしでRTLになる。 */
export function Screen({ title, children, showBack = true, actions }: Props) {
  const { t, settings } = useApp();
  return (
    <SafeAreaView style={[styles.root, { direction: isRtl(settings.languageCode) ? 'rtl' : 'ltr' }]}>
      <View style={styles.header}>
        {showBack && <TextButton icon={isRtl(settings.languageCode) ? 'arrow-right' : 'arrow-left'} label={t('back')} onPress={() => router.back()} />}
        <Text accessibilityRole="header" style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {actions}
      </View>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  title: { flex: 1, minWidth: 90, fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'left' },
});
