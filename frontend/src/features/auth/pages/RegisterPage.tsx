import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { paths } from '@app/paths';
import { useAuth } from '@context/AuthContext';
import { Button } from '@components/ui/Button';
import { Alert } from '@components/ui/Alert';
import { handleApiError } from '@utils/handleApiError';
import { EMAIL_REGEX, PHONE_REGEX } from '@utils/validators';
import type { RegisterRequest } from '@/types/api';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterRequest>({
    defaultValues: { name: '', email: '', phone: '', password: '' },
  });

  const onSubmit = async (values: RegisterRequest) => {
    setServerError(null);
    try {
      await registerUser(values);
      navigate(paths.home, { replace: true });
    } catch (err) {
      setServerError(handleApiError(err, 'Registration failed. Please try again.'));
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <h1 className="mb-1 font-serif text-3xl text-ink-900">Create your account</h1>
      <p className="mb-6 text-sm text-ink-500">Join Aurum to shop fine gold &amp; jewellery.</p>

      {serverError && (
        <div className="mb-4">
          <Alert tone="error">{serverError}</Alert>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6" noValidate>
        <div>
          <label className="label" htmlFor="name">
            Full name
          </label>
          <input
            id="name"
            className="input"
            autoComplete="name"
            {...register('name', { required: 'Name is required' })}
          />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>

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
          <label className="label" htmlFor="phone">
            Phone (10 digits)
          </label>
          <input
            id="phone"
            inputMode="numeric"
            className="input"
            autoComplete="tel"
            {...register('phone', {
              required: 'Phone is required',
              pattern: { value: PHONE_REGEX, message: 'Phone must be 10 digits' },
            })}
          />
          {errors.phone && <p className="field-error">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="input"
            autoComplete="new-password"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Use at least 8 characters' },
            })}
          />
          {errors.password && <p className="field-error">{errors.password.message}</p>}
        </div>

        <Button type="submit" loading={isSubmitting} className="w-full">
          Create Account
        </Button>

        <p className="text-center text-sm text-ink-500">
          Already have an account?{' '}
          <Link to={paths.login} className="font-medium text-gold-700 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
