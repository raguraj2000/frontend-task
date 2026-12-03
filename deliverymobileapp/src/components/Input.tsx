import { View, TextInput, TextInputProps, StyleSheet } from 'react-native';
import { colors, radius, minTouch, spacing, text } from '../theme';
import { AppText } from './AppText';
import { InputProps } from '@/types';

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <View style={styles.container}>
      {label && (
        <AppText variant='label' style={styles.label}>
          {label}
        </AppText>
      )}

      <TextInput
        style={[styles.input, error && styles.inputError, style]}
        placeholderTextColor={colors.border}
        {...props}
      />

      {error && (
        <AppText
          variant='caption'
          color={colors.error.text}
          style={styles.errorText}
        >
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.xl,
  },
  label: {
    marginBottom: spacing.sm,
  },
  input: {
    height: minTouch, // 48px touch target
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: radius.md, // 8px
    paddingHorizontal: spacing.lg,
    color: colors.text,
    ...text.body,
  },
  inputError: {
    borderColor: colors.error.text,
    backgroundColor: colors.error.bg,
  },
  errorText: {
    marginTop: spacing.xs,
  },
});
