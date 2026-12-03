import { View, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '@/theme';

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleSkeleton} />
        <View style={styles.chipSkeleton} />
      </View>
      <View style={styles.lineSkeleton} />
      <View style={[styles.lineSkeleton, { width: '80%', marginBottom: 0 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radius.card,
    borderColor: colors.divider,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  titleSkeleton: {
    height: 20,
    width: 100,
    backgroundColor: colors.divider,
    borderRadius: radius.sm,
  },
  chipSkeleton: {
    height: 24,
    width: 80,
    backgroundColor: colors.divider,
    borderRadius: radius.full,
  },
  lineSkeleton: {
    height: 16,
    width: '60%',
    backgroundColor: colors.divider,
    borderRadius: radius.sm,
    marginBottom: spacing.xs,
  },
});
