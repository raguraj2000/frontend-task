import { Pressable, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { AppText } from '@/components/AppText';
import { ScreenHeader } from '@/components/ScreenHeader';
import { navigate } from '@/lib/navigation';
import { useChangesStore } from '@/store/changesStore';
import { colors, minTouch, radius, spacing } from '@/theme';

// "Changes (1)" button in the list header (A4, A10)
function ChangesButton() {
  const unsentCount = useChangesStore(
    (s) => s.changes.filter((c) => c.state !== 'sent').length,
  );

  return (
    <Pressable
      onPress={navigate.toChanges}
      style={({ pressed }) => [styles.changesButton, pressed && styles.pressed]}
      accessibilityRole='button'
      accessibilityLabel={`Changes, ${unsentCount} not sent`}
    >
      <AppText variant='label' color={colors.primary}>
        {unsentCount > 0 ? `Changes (${unsentCount})` : 'Changes'}
      </AppText>
    </Pressable>
  );
}

export default function DeliveryLayout() {
  return (
    <Stack>
      {/* A4: "Deliveries" + Changes button, no back */}
      <Stack.Screen
        name='index'
        options={{
          header: () => (
            <ScreenHeader title='Deliveries' right={<ChangesButton />} />
          ),
        }}
      />
      {/* B1: draws its own "← DO-1001" header (needed for the keyboard) */}
      <Stack.Screen name='delivery/[id]' options={{ headerShown: false }} />
      {/* C1: "← Changes" */}
      <Stack.Screen
        name='changes'
        options={{
          header: () => <ScreenHeader title='Changes' onBack={navigate.back} />,
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  changesButton: {
    minHeight: minTouch,
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
});
