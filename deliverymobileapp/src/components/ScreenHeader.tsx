import type { ReactNode } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { AppText } from './AppText';
import { colors, spacing, minTouch } from '@/theme';

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void; // shows the ← button
  right?: ReactNode; // e.g. "Changes (1)" button
}

// Figma app bar: white, 58 tall, [←] Title ........ [right]
export function ScreenHeader({ title, onBack, right }: ScreenHeaderProps) {
  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.bar}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            style={styles.back}
            accessibilityRole='button'
            accessibilityLabel='Back'
          >
            <ArrowLeft size={24} color={colors.text} />
          </Pressable>
        ) : null}

        <AppText variant='title' style={styles.title} numberOfLines={1}>
          {title}
        </AppText>

        {right}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  bar: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  back: {
    width: minTouch,
    height: minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
});
