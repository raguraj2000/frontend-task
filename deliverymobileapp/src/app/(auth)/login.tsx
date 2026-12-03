import { View, StyleSheet } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/services/authApi';
import { Screen } from '@/components/Screen';
import { AppText } from '@/components/AppText';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { colors, spacing, fonts } from '@/theme';

const loginSchema = z.object({
  email: z.email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { isSubmitting, errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const loginAction = async (data: LoginFormData) => {
    return authApi
      .login(data.email, data.password)
      .then(() => {
        useAuthStore.getState().signIn();
      })
      .catch((err: any) => {
        const message = !err.response
          ? 'No internet connection. Try again.'
          : 'Wrong email or password. Try again.';
        setError('root', { message });
      });
  };

  const hasRootError = Boolean(errors.root);

  return (
    <Screen style={styles.screen}>
      <View style={styles.content}>
        <AppText variant='title' style={styles.title}>
          Delivery Tracker
        </AppText>
        <AppText
          variant='body'
          color={colors.textMuted}
          style={styles.subtitle}
        >
          Sign in to see your deliveries
        </AppText>

        {errors?.root && (
          <View style={styles.errorBanner}>
            <AppText variant='label' color={colors.error.text}>
              {errors?.root?.message || 'Wrong email or password. Try again.'}
            </AppText>
          </View>
        )}

        <Controller
          control={control}
          name='email'
          render={({
            field: { onChange, onBlur, value },
            fieldState: { error },
          }) => (
            <Input
              label='Email'
              placeholder='driver@example.com'
              keyboardType='email-address'
              autoCapitalize='none'
              onBlur={onBlur}
              onChangeText={(text) => {
                if (hasRootError) clearErrors('root');
                onChange(text);
              }}
              value={value}
              editable={!isSubmitting}
              style={[error?.message && styles.error]}
              error={error?.message ?? undefined}
            />
          )}
        />

        <Controller
          control={control}
          name='password'
          render={({
            field: { onChange, onBlur, value },
            fieldState: { error },
          }) => (
            <Input
              label='Password'
              placeholder='••••••••'
              secureTextEntry
              onBlur={onBlur}
              onChangeText={(text) => {
                if (hasRootError) clearErrors('root');
                onChange(text);
              }}
              value={value}
              editable={!isSubmitting}
              style={[error?.message && styles.error]}
              error={error?.message ?? undefined}
            />
          )}
        />

        <Button
          title={isSubmitting ? 'Signing in...' : 'Sign in'}
          onPress={() => handleSubmit(loginAction)()}
          disabled={isSubmitting}
          style={styles.button}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.xs,
  },
  title: {
    marginBottom: spacing.lg,
    fontVariant: fonts.semiBold,
  },
  subtitle: {
    marginBottom: spacing.xl,
  },
  errorBanner: {
    backgroundColor: colors.error.bg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  button: {
    marginTop: spacing.xs,
  },
  error: {
    borderColor: colors.error.text,
    borderWidth: 2,
  },
});
