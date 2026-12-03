import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { authApi } from '@/services/authApi';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

// Same rules as the mobile login

const loginSchema = z.object({
  email: z.email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// W1 login, W9 login error
export function LoginPage() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    shouldFocusError: false,
  });

  // Runs only when zod validation passes.
  // On success the tokens are saved and the router opens "/" by itself.
  const onSubmit = async ({ email, password }: LoginFormData) => {
    try {
      await authApi.login(email, password);
    } catch (err: any) {
      setError('root', {
        message: err.response
          ? 'Wrong email or password. Try again.'
          : 'Check your connection and try again.',
      });
    }
  };

  const hasRootError = Boolean(errors.root);

  return (
    <main className='grid min-h-screen place-items-center p-4'>
      <Card className='flex w-full max-w-100 flex-col gap-4 p-8'>
        <div className='flex flex-col gap-2'>
          <h1 className='text-xl font-semibold'>Delivery Tracker</h1>
          <p className='text-muted'>Sign in to manage deliveries</p>
        </div>

        {errors.root?.message ? <Banner message={errors.root.message} /> : null}

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate // zod shows the messages, not the browser
          className='flex flex-col gap-4'
        >
          <Input
            label='Email'
            type='email'
            autoComplete='email'
            placeholder='staff@example.com'
            error={errors.email?.message}
            invalid={hasRootError}
            {...register('email')}
          />
          <Input
            label='Password'
            type='password'
            autoComplete='current-password'
            placeholder='••••••••'
            error={errors.password?.message}
            invalid={hasRootError}
            {...register('password')}
          />
          <Button type='submit' disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Card>
    </main>
  );
}
