import { FlashList } from '@shopify/flash-list';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DeliveryCard } from '@/components/DeliveryCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import { OfflineBanner } from '@/components/OfflineBanner';
import { NoticeBar } from '@/components/NoticeBar';
import { useDeliveries } from '@/hooks/useDeliveries';
import { useChangesStore } from '@/store/changesStore';
import { colors, spacing } from '@/theme';
import { Delivery, PendingChange } from '@/types';

const SKELETON_ITEMS = [1, 2, 3, 4, 5];

export default function DeliveriesScreen() {
  const {
    deliveries,
    total,
    loadedAt,
    error,
    isFirstLoad,
    isRefreshing,
    isLoadingMore,
    refresh,
    loadMore,
    retry,
  } = useDeliveries();
  const changes = useChangesStore((s) => s.changes);

  const latestChange = new Map<string, PendingChange>();
  changes.forEach((change) => {
    if (!latestChange.has(change.deliveryId)) {
      latestChange.set(change.deliveryId, change);
    }
  });

  const renderItem = ({ item }: { item: Delivery }) => {
    const change = latestChange.get(item.id);
    const showSavedStatus =
      change &&
      (change.state === 'waiting' ||
        (change.state === 'sent' && change.createdAt > loadedAt));

    return (
      <DeliveryCard
        delivery={showSavedStatus ? { ...item, status: change.status } : item}
        changeState={change?.state === 'sent' ? undefined : change?.state}
      />
    );
  };

  if (isFirstLoad) {
    return (
      <View style={styles.screen}>
        <OfflineBanner />
        <View style={styles.skeletons}>
          {SKELETON_ITEMS.map((id) => (
            <SkeletonCard key={id} />
          ))}
        </View>
      </View>
    );
  }

  if (error && deliveries.length === 0) {
    return (
      <View style={styles.screen}>
        <OfflineBanner />
        <View style={[styles.screen, styles.center]}>
          <AppText variant='heading' align='center'>
            Could not load deliveries
          </AppText>
          <AppText variant='caption' color={colors.textMuted} align='center'>
            {error}
          </AppText>
          <Button
            title='Retry'
            variant='outline'
            onPress={retry}
            style={styles.retry}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <OfflineBanner />

      <FlashList
        data={deliveries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        extraData={changes}
        contentContainerStyle={styles.content}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          deliveries.length > 0 ? (
            <AppText
              variant='caption'
              color={colors.textMuted}
              style={styles.subHeader}
            >
              {total} deliveries · Pull down to refresh
            </AppText>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant='heading' align='center'>
              No deliveries yet
            </AppText>
            <AppText variant='caption' color={colors.textMuted} align='center'>
              Pull down to refresh.
            </AppText>
          </View>
        }
        ListFooterComponent={
          <ListFooter
            isLoadingMore={isLoadingMore}
            error={deliveries.length > 0 ? error : null}
            onRetry={retry}
          />
        }
      />

      <NoticeBar />
    </View>
  );
}

interface ListFooterProps {
  isLoadingMore: boolean;
  error: string | null;
  onRetry: () => void;
}

function ListFooter({ isLoadingMore, error, onRetry }: ListFooterProps) {
  if (isLoadingMore) {
    return (
      <AppText
        variant='caption'
        color={colors.textMuted}
        align='center'
        style={styles.footer}
      >
        Loading more...
      </AppText>
    );
  }

  if (error) {
    return (
      <View style={[styles.footer, styles.center]}>
        <AppText variant='caption' color={colors.textMuted} align='center'>
          {error}
        </AppText>
        <Button
          title='Retry'
          variant='outline'
          onPress={onRetry}
          style={styles.retry}
        />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
  },
  skeletons: {
    paddingTop: spacing.md,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  subHeader: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  empty: {
    gap: spacing.xs,
    paddingTop: spacing.xxl * 6,
  },
  footer: {
    padding: spacing.lg,
  },
  retry: {
    alignSelf: 'stretch',
    marginTop: spacing.md,
  },
});
