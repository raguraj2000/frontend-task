import { useState } from 'react';
import { Linking, Modal, Pressable, View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { AppText } from './AppText';
import { Button } from './Button';
import { colors, radius, spacing } from '@/theme';

interface PhotoPickerProps {
  photoUri: string | null;
  onChange: (uri: string | null) => void;
  requiredError?: string; // B3: "Add a photo of the delivery note..."
}

type Problem = 'cameraDenied' | 'cannotOpen' | null;

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.6, // keeps the photo well under the 5 MB API limit
};

// "Delivery note photo" card: B1, B2, B3, B6 (sheet), B8 (problems)
export function PhotoPicker({
  photoUri,
  onChange,
  requiredError,
}: PhotoPickerProps) {
  const [problem, setProblem] = useState<Problem>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const takePhoto = async () => {
    setIsSheetOpen(false);
    setProblem(null);

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return setProblem('cameraDenied');

    try {
      const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
      if (!result.canceled) onChange(result.assets[0].uri); // cancel = do nothing
    } catch {
      setProblem('cannotOpen');
    }
  };

  const chooseFromGallery = async () => {
    setIsSheetOpen(false);
    setProblem(null);

    // Gallery needs no permission on Android, so it works even if camera is denied
    try {
      const result = await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
      if (!result.canceled) onChange(result.assets[0].uri);
    } catch {
      setProblem('cannotOpen');
    }
  };

  // Which message to show under the title
  let message = 'Required for Delivered. Optional for other statuses.';
  if (requiredError) message = requiredError;
  if (problem === 'cameraDenied')
    message =
      'Camera access is off. Allow it in settings, or choose a photo from the gallery.';
  if (problem === 'cannotOpen')
    message =
      'Could not open that photo. It may not be saved on this phone. Choose another or take a new one.';

  const isError = Boolean(requiredError || problem);

  return (
    <View style={[styles.card, requiredError ? styles.cardError : null]}>
      <AppText variant='label'>Delivery note photo</AppText>
      <AppText
        variant='caption'
        color={isError ? colors.error.text : colors.textMuted}
      >
        {message}
      </AppText>

      {photoUri ? (
        <>
          {/* B2: preview */}
          <View style={styles.preview}>
            <Image
              source={{ uri: photoUri }}
              style={styles.image}
              contentFit='cover'
              onError={() => {
                onChange(null);
                setProblem('cannotOpen');
              }}
            />
            <AppText variant='caption' color={colors.textMuted} align='center'>
              delivery-note.jpg · saved on this phone
            </AppText>
          </View>
          <View style={styles.row}>
            <Button
              title='Retake'
              variant='outline'
              onPress={() => setIsSheetOpen(true)}
              style={styles.half}
            />
            <Button
              title='Remove'
              variant='outline'
              onPress={() => onChange(null)}
              style={styles.half}
            />
          </View>
        </>
      ) : (
        <View style={styles.buttons}>
          {problem === 'cameraDenied' ? (
            <Button
              title='Open settings'
              variant='outline'
              onPress={() => Linking.openSettings()}
            />
          ) : (
            <Button title='Take photo' onPress={takePhoto} />
          )}
          <Button
            title='Choose from gallery'
            variant={problem === 'cameraDenied' ? 'primary' : 'outline'}
            onPress={chooseFromGallery}
          />
        </View>
      )}

      {/* B6: photo source sheet */}
      <Modal
        visible={isSheetOpen}
        transparent
        animationType='slide'
        onRequestClose={() => setIsSheetOpen(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setIsSheetOpen(false)}
        />
        <View style={styles.sheet}>
          <AppText variant='heading'>Add delivery note photo</AppText>
          <Button title='Take photo' onPress={takePhoto} />
          <Button
            title='Choose from gallery'
            variant='outline'
            onPress={chooseFromGallery}
          />
          <Button
            title='Cancel'
            variant='outline'
            onPress={() => setIsSheetOpen(false)}
          />
        </View>
      </Modal>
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
  cardError: {
    borderColor: colors.error.text,
  },
  preview: {
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
  },
  image: {
    height: 140,
    borderRadius: radius.sm,
  },
  buttons: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  sheet: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
});
