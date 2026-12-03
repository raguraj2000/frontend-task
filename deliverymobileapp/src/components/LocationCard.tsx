import { ActivityIndicator, Linking, View, StyleSheet } from 'react-native';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { Clock, MapPin, Signal, X } from 'lucide-react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { colors, radius, spacing } from '@/theme';
import { LocationData } from '@/types';
import { LocationStatus } from '@/hooks/useLocation';

interface LocationCardProps {
  status: LocationStatus;
  location: LocationData | null;
  onRetry: () => void;
}

// "13.00670° N, 80.25760° E"
const formatCoords = ({ latitude, longitude }: LocationData) =>
  `${Math.abs(latitude).toFixed(5)}° ${latitude >= 0 ? 'N' : 'S'}, ` +
  `${Math.abs(longitude).toFixed(5)}° ${longitude >= 0 ? 'E' : 'W'}`;

// Android screen for turning on location (GPS)
const openLocationSettings = () =>
  Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');

// B9: one card, different text per location status
export function LocationCard({ status, location, onRetry }: LocationCardProps) {
  if (status === 'loading') {
    return (
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <ActivityIndicator size='small' color={colors.text} />
          <AppText variant='label'>Getting location…</AppText>
        </View>
        <AppText variant='caption' color={colors.textMuted}>
          You can save without waiting.
        </AppText>
      </View>
    );
  }

  if (status === 'captured' && location) {
    return (
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <MapPin size={16} color={colors.success} />
          <AppText variant='label'>Location captured</AppText>
        </View>
        <AppText variant='caption' color={colors.textMuted}>
          {formatCoords(location)}
          {'\n'}Accuracy {location.accuracy} m ·{' '}
          {format(parseISO(location.recordedAt), 'h:mm a')} IST
        </AppText>
      </View>
    );
  }

  if (status === 'lastKnown' && location) {
    const age = formatDistanceToNow(parseISO(location.recordedAt), {
      addSuffix: true,
    });
    return (
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Clock size={16} color={colors.text} />
          <AppText variant='label'>Using last known location</AppText>
        </View>
        <AppText variant='caption' color={colors.textMuted}>
          {formatCoords(location)}
          {'\n'}Recorded {age} · Accuracy {location.accuracy} m
        </AppText>
        <Button title='Try again' variant='outline' onPress={onRetry} />
      </View>
    );
  }

  if (status === 'weak') {
    return (
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Signal size={16} color={colors.text} />
          <AppText variant='label'>GPS signal is weak</AppText>
        </View>
        <AppText variant='caption' color={colors.textMuted}>
          Move outdoors, then try again. You can still save.
        </AppText>
        <Button title='Try again' variant='outline' onPress={onRetry} />
      </View>
    );
  }

  if (status === 'permissionOff') {
    return (
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <X size={16} color={colors.text} />
          <AppText variant='label'>Location permission is off</AppText>
        </View>
        <AppText variant='caption' color={colors.textMuted}>
          The delivery will be saved without location.
        </AppText>
        <Button
          title='Open settings'
          variant='outline'
          onPress={() => Linking.openSettings()}
        />
      </View>
    );
  }

  // servicesOff
  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <X size={16} color={colors.text} />
        <AppText variant='label'>Location services are off</AppText>
      </View>
      <AppText variant='caption' color={colors.textMuted}>
        Turn on location, or save without it.
      </AppText>
      <Button
        title='Open location settings'
        variant='outline'
        onPress={openLocationSettings}
      />
      <Button title='Try again' variant='outline' onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: radius.card,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
