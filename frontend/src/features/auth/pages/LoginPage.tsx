import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { paths } from '@app/paths';
import { useAuth } from '@context/AuthContext';
import { Button } from '@components/ui/Button';
import { Alert } from '@components/ui/Alert';
import { handleApiError } from '@utils/handleApiError';
import { EMAIL_REGEX } from '@utils/validators';
import type { LoginRequest } from '@/types/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || paths.home;
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (values: LoginRequest) => {
    setServerError(null);
    try {
      await login(values);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(handleApiError(err, 'Invalid email or password.'));
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="mb-1 font-serif text-3xl text-ink-900">Welcome back</h1>
      <p className="mb-6 text-sm text-ink-500">Sign in to continue your purchase.</p>

      {serverError && (
        <div className="mb-4">
          <Alert tone="error">{serverError}</Alert>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6" noValidate>
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="input"
            autoComplete="email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: EMAIL_REGEX, message: 'Enter a valid email' },
            })}
          />
          {errors.email && <p className="field-error">{errors.email.message}</p>}
        </div>

        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="input"
            autoComplete="current-password"
            {...register('password', { required: 'Password is required' })}
          />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full">
          Sign In
        </Button>

        <p className="text-center text-sm text-ink-500">
          New to Aurum?{' '}
          <Link to={paths.register} className="font-medium text-gold-700 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
