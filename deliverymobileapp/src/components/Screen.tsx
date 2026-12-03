import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ViewProps,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme';

interface ScreenProps extends ViewProps {
  withPadding?: boolean;
}

export function Screen({
  children,
  style,
  withPadding = true,
  ...props
}: ScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[styles.container, withPadding && styles.padding, style]}
          {...props}
        >
          {children}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  keyboardView: { flex: 1 },
  container: { flex: 1 },
  padding: { padding: spacing.lg },
});
