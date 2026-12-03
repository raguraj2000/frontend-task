import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { colors, spacing } from '@/theme';
import { notice } from '@/lib/notice';

// B7: dark message at the bottom, hides after 4 seconds
export function NoticeBar() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => notice.subscribe(setMessage), []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return (
    <View style={styles.bar} accessibilityLiveRegion='polite'>
      <AppText color={colors.onPrimary}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', // B7: full-width bar at the bottom
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.offlineBg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
