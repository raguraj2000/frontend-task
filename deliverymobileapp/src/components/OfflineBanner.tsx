import { View, StyleSheet } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import { AppText } from './AppText';
import { colors, spacing } from '@/theme';

// A10: shown under the header while the phone has no internet
export function OfflineBanner() {
  const { isConnected } = useNetInfo();
  if (isConnected !== false) return null; // null = still checking

  return (
    <View style={styles.banner} accessibilityRole='alert'>
      <AppText color={colors.onPrimary}>
        You are offline. Changes are saved on this phone.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.offlineBg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
