import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthLayout } from '../../layouts/AuthLayout';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { authApi } from '../../services/api/authApi';
import { ROUTES } from '../../constants/routes';

export function OfficerRegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      aadhaarNumber: '',
      token: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values) => {
    if (values.password !== values.confirmPassword) {
      setError('Password and confirm password must match.');
      return;
    }

    setError('');
    setMessage('');

    try {
      await authApi.registerInvitedOfficer({
        name: values.name,
        email: values.email,
        phone: values.phone,
        aadhaarNumber: values.aadhaarNumber,
        token: values.token,
        password: values.password,
      });

      setMessage('Officer registration successful. Please login with email, password and OTP.');
      setTimeout(() => navigate(ROUTES.OFFICER_LOGIN), 1200);
    } catch (err) {
      setError(err?.message || 'Failed to register officer.');
    }
  };

  return (
    <AuthLayout
      title="Officer First-Time Registration"
      subtitle="Use the unique invitation token sent to your email. Each token is valid for 24 hours from issue time."
      footer={(
        <p className="text-sm text-slate-600">
          Already registered?{' '}
          <Link className="font-semibold text-sky-700 hover:text-sky-800" to={ROUTES.OFFICER_LOGIN}>
            Officer login
          </Link>
        </p>
      )}
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <FormField label="Full Name" error={errors.name?.message} required>
          <TextInput
            {...register('name', { required: 'Name is required' })}
            placeholder="Enter full name"
          />
        </FormField>

        <FormField label="Email (invited email only)" error={errors.email?.message} required>
          <TextInput
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter a valid email address',
              },
            })}
            placeholder="Enter invited email"
          />
        </FormField>

        <FormField label="Phone (optional)" error={errors.phone?.message}>
          <TextInput
            {...register('phone')}
            placeholder="Enter phone number"
          />
        </FormField>

        <FormField label="Aadhaar Number" error={errors.aadhaarNumber?.message} required>
          <TextInput
            {...register('aadhaarNumber', {
              required: 'Aadhaar number is required',
              pattern: {
                value: /^\d{12}$/,
                message: 'Aadhaar number must be 12 digits',
              },
            })}
            maxLength={12}
            placeholder="Enter 12-digit Aadhaar"
          />
        </FormField>

        <FormField label="Invitation Token" error={errors.token?.message} required>
          <TextInput
            {...register('token', { required: 'Invitation token is required' })}
            placeholder="Paste invitation token"
          />
        </FormField>

        <FormField label="Password" error={errors.password?.message} required>
          <TextInput
            type="password"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Minimum 8 characters required' },
            })}
            placeholder="Set password"
          />
        </FormField>

        <FormField label="Confirm Password" error={errors.confirmPassword?.message} required>
          <TextInput
            type="password"
            {...register('confirmPassword', {
              required: 'Confirm password is required',
            })}
            placeholder="Confirm password"
          />
        </FormField>

        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Complete Registration
        </Button>
      </form>
    </AuthLayout>
  );
}
