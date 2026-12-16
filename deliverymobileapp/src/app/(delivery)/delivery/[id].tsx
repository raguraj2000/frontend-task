import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useNetInfo } from '@react-native-community/netinfo';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, parseISO } from 'date-fns';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { LocationCard } from '@/components/LocationCard';
import { PhotoPicker } from '@/components/PhotoPicker';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusChip } from '@/components/StatusChip';
import { StatusOption } from '@/components/StatusOption';
import { useLocation } from '@/hooks/useLocation';
import { deliveryCache } from '@/lib/deliveryCache';
import { navigate } from '@/lib/navigation';
import { notice } from '@/lib/notice';
import { deliveriesApi } from '@/services/deliveriesApi';
import { getErrorMessage } from '@/services/api';
import { useChangesStore } from '@/store/changesStore';
import { colors, radius, spacing } from '@/theme';
import { Delivery, DELIVERY_STATUSES } from '@/types';

export default function DeliveryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // Open from the list's data first, so this screen works offline
  const [delivery, setDelivery] = useState<Delivery | null>(
    deliveryCache.get(id) ?? null,
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (delivery) return;
    deliveriesApi
      .getDelivery(id)
      .then(setDelivery)
      .catch((err) => setLoadError(getErrorMessage(err)));
  }, [id]);

  if (!delivery) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <ScreenHeader title='' onBack={navigate.back} />
        <View style={styles.center}>
          {loadError ? (
            <AppText color={colors.textMuted} align='center'>
              {loadError}
            </AppText>
          ) : (
            <ActivityIndicator color={colors.primary} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  return <UpdateDeliveryForm delivery={delivery} />;
}

function UpdateDeliveryForm({ delivery }: { delivery: Delivery }) {
  const { isConnected } = useNetInfo();
  const addChange = useChangesStore((s) => s.addChange);
  const location = useLocation();

  // A change saved on this phone may not be on the server yet. Start from it,
  // or a second edit would send the old status and undo the first one.
  const [latestChange] = useState(() =>
    useChangesStore
      .getState()
      .changes.find((c) => c.deliveryId === delivery.id && c.state !== 'sent'),
  );
  const currentStatus = latestChange?.status ?? delivery.status;

  const [status, setStatus] = useState(currentStatus);
  const [remarks, setRemarks] = useState(
    latestChange?.remarks ?? delivery.remarks ?? '',
  );
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [showPhotoError, setShowPhotoError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // A fast double tap calls onSave twice before isSaving re-renders the
  // button as disabled. A ref changes at once, so the second tap is ignored.
  const isSavingRef = useRef(false);

  // The API needs a photo when the status CHANGES to Delivered
  const isPhotoMissing =
    status === 'Delivered' && currentStatus !== 'Delivered' && !photoUri;

  const onSave = async () => {
    if (isSavingRef.current) return; // already saving: don't add the change twice
    if (isPhotoMissing) {
      setShowPhotoError(true); // B3
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);

    // Status, remarks, photo and location go together as ONE change.
    // Saved on the phone first, then sent (now, or when back online).
    await addChange({
      deliveryId: delivery.id,
      orderNumber: delivery.orderNumber,
      customer: delivery.customer,
      fromStatus: currentStatus,
      status,
      remarks: remarks.trim(),
      photoUri,
      location: location.location, // null if not available: still saves
    });

    const noLocation = location.location ? '' : ' without location';
    notice.show(
      isConnected !== false
        ? `Update saved${noLocation}.`
        : `Saved on this phone${noLocation}. It will send when you are online.`,
    );
    navigate.back();
  };

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <ScreenHeader title={delivery.orderNumber} onBack={navigate.back} />

      {/* Save bar stays at the bottom and moves above the keyboard (B4, B5) */}
      <KeyboardAvoidingView style={styles.flex} behavior='padding'>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps='handled'
        >
          {/* Summary */}
          <View style={styles.card}>
            <StatusChip status={currentStatus} />
            <AppText variant='label'>{delivery.customer}</AppText>
            <AppText>
              {delivery.address}, {delivery.pinCode}
            </AppText>
            <AppText variant='caption' color={colors.textMuted}>
              Quantity {delivery.quantity} · Scheduled{' '}
              {format(parseISO(delivery.scheduledDate), 'd MMM yyyy')}
            </AppText>
          </View>

          {/* Change status */}
          <View style={styles.section}>
            <AppText variant='label'>Change status</AppText>
            {DELIVERY_STATUSES.map((option) => (
              <StatusOption
                key={option}
                label={option}
                selected={status === option}
                onPress={() => setStatus(option)}
              />
            ))}
          </View>

          <PhotoPicker
            photoUri={photoUri}
            onChange={(uri) => {
              setPhotoUri(uri);
              setShowPhotoError(false);
            }}
            requiredError={
              showPhotoError && isPhotoMissing
                ? 'Add a photo of the delivery note to mark this as Delivered.'
                : undefined
            }
          />

          <Input
            label='Remarks (optional)'
            placeholder='Add a short note'
            value={remarks}
            onChangeText={setRemarks}
            maxLength={500}
          />

          <LocationCard
            status={location.status}
            location={location.location}
            onRetry={location.retry}
          />
        </ScrollView>

        <View style={styles.saveBar}>
          <Button
            title={isSaving ? 'Saving...' : 'Save update'}
            onPress={onSave}
            disabled={isSaving}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  content: {
    gap: spacing.lg,
    padding: spacing.lg,
  },
  card: {
    gap: spacing.xs,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: radius.card,
  },
  section: {
    gap: spacing.sm,
  },
  saveBar: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
});
