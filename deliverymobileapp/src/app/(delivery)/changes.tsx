import { FlashList } from '@shopify/flash-list';
import { StyleSheet, View } from 'react-native';
import { format, parseISO } from 'date-fns';
import { Check, Clock, X } from 'lucide-react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useChangesStore } from '@/store/changesStore';
import { colors, radius, spacing, statusStyles } from '@/theme';
import { ChangeState, PendingChange } from '@/types';
import { OfflineBanner } from '@/components/OfflineBanner';

// Chip colours reuse the status colours: amber / red / green
const CHIPS = {
  waiting: { label: 'Waiting', Icon: Clock, ...statusStyles.Pending },
  failed: { label: 'Failed', Icon: X, ...colors.error },
  sent: { label: 'Sent', Icon: Check, ...statusStyles.Delivered },
};

function SyncChip({ state }: { state: ChangeState }) {
  const { label, Icon, bg, text } = CHIPS[state];
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      <Icon size={12} color={text} strokeWidth={2.5} />
      <AppText variant='caption' color={text}>
        {label}
      </AppText>
    </View>
  );
}

function ChangeCard({ change }: { change: PendingChange }) {
  const retryChange = useChangesStore((s) => s.retryChange);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText variant='heading'>{change.orderNumber}</AppText>
        <SyncChip state={change.state} />
      </View>

      <AppText>
        {change.fromStatus} → {change.status}
      </AppText>
      <AppText variant='caption' color={colors.textMuted}>
        {change.photoUri ? 'Photo' : 'No photo'} ·{' '}
        {change.location ? 'Location' : 'No location'}
      </AppText>

      {change.state === 'waiting' && (
        <AppText variant='caption' color={colors.textMuted}>
          Will send when you are online
        </AppText>
      )}

      {change.state === 'sent' && change.sentAt && (
        <AppText variant='caption' color={colors.textMuted}>
          Sent {format(parseISO(change.sentAt), 'd MMM yyyy, h:mm a')} IST
        </AppText>
      )}

      {change.state === 'failed' && (
        <>
          <AppText variant='caption' color={colors.error.text}>
            {change.error}
            {'\n'}The change is still saved on this phone.
          </AppText>
          <Button
            title='Retry'
            variant='outline'
            onPress={() => retryChange(change.changeId)}
          />
        </>
      )}
    </View>
  );
}

export default function ChangesScreen() {
  const changes = useChangesStore((s) => s.changes);

  return (
    <View style={styles.screen}>
      <OfflineBanner />
      <FlashList
        data={changes}
        keyExtractor={(item) => item.changeId}
        renderItem={({ item }) => <ChangeCard change={item} />}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <AppText color={colors.textMuted} align='center'>
            No changes yet.
          </AppText>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: radius.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
  },
});
