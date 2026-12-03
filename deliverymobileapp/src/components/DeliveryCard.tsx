import { memo } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { format, parseISO } from 'date-fns';
import { AppText } from './AppText';
import { StatusChip } from './StatusChip';
import { colors, spacing, radius, minTouch, statusStyles } from '@/theme';
import { navigate } from '@/lib/navigation';
import { ChangeState, Delivery } from '@/types';

interface DeliveryCardProps {
  delivery: Delivery;
  changeState?: ChangeState; // from the offline queue (A10, B7)
}

export function DeliveryCard({ delivery, changeState }: DeliveryCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => navigate.toDeliveryDetail(delivery.id)}
      accessibilityRole='button'
    >
      <View style={styles.header}>
        <AppText variant='heading'>{delivery.orderNumber}</AppText>
        <StatusChip status={delivery.status} />
      </View>

      <AppText variant='label' style={styles.customer}>
        {delivery.customer}
      </AppText>

      {/* Plot 12, Demo Street, Adyar · Qty 24 · 29 Nov */}
      <AppText variant='caption' color={colors.textMuted}>
        {delivery.address} · Qty {delivery.quantity} ·{' '}
        {format(parseISO(delivery.scheduledDate), 'd MMM')}
      </AppText>

      {changeState === 'waiting' && (
        <AppText
          variant='label'
          color={statusStyles.Pending.text}
          style={styles.change}
        >
          Change waiting to send
        </AppText>
      )}
      {changeState === 'failed' && (
        <AppText
          variant='caption'
          color={colors.error.text}
          style={styles.change}
        >
          Change failed. Open Changes to retry.
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radius.card,
    minHeight: minTouch,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  pressed: {
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  customer: {
    marginBottom: spacing.xs,
  },
  change: {
    marginTop: spacing.xs,
  },
});
