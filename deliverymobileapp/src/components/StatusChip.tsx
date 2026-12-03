import { View, StyleSheet } from 'react-native';
import { Check, Circle, Truck } from 'lucide-react-native';
import { statusStyles, radius, spacing } from '../theme';
import { DeliveryStatus } from '@/types';
import { AppText } from './AppText';

interface StatusChipProps {
  status: DeliveryStatus;
}

// Status is always shown with an icon and a word, never colour alone.
// (expo-symbols only works on iOS, so we use lucide icons on Android.)
export function StatusChip({ status }: StatusChipProps) {
  const config = statusStyles[status];

  return (
    <View style={[styles.chip, { backgroundColor: config.bg }]}>
      {status === 'Pending' && (
        <Circle size={6} color={config.text} fill={config.text} />
      )}
      {status === 'In transit' && <Truck size={12} color={config.text} />}
      {status === 'Delivered' && <Check size={12} color={config.text} />}

      <AppText variant='caption' color={config.text}>
        {status}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
});
