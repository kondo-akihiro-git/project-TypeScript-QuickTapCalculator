import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors } from './theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'plain' | 'primary' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function TextButton({ label, onPress, variant = 'plain', disabled, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={{ color: '#00000022' }}
      style={({ pressed }) => [styles.base, styles[variant], pressed && styles.pressed, disabled && styles.disabled, style]}
    >
      <Text style={[styles.label, variant !== 'plain' && styles.inverse]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    minWidth: 52,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plain: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  primary: { backgroundColor: colors.primary },
  danger: { backgroundColor: colors.danger },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  label: { fontSize: 16, fontWeight: '600', color: colors.text, textAlign: 'center' },
  inverse: { color: '#FFFFFF' },
});
