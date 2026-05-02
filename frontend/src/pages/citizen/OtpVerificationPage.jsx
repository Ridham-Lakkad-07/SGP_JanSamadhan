import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AuthLayout } from '../../layouts/AuthLayout';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { authApi } from '../../services/api/authApi';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';

export function OtpVerificationPage() {
  const navigate = useNavigate();
  const { login, getPendingRegistration, clearPendingRegistration, savePendingRegistration } = useAuth();
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [pendingData, setPendingData] = useState(null);
  const [secondsRemaining, setSecondsRemaining] = useState(120);
  const [isResending, setIsResending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { otp: '' },
  });

  useEffect(() => {
    const data = getPendingRegistration();
    if (!data) {
      navigate(ROUTES.CITIZEN_SIGNUP, { replace: true });
      return;
    }
    setPendingData(data);
  }, [getPendingRegistration, navigate]);

  useEffect(() => {
    if (!pendingData) return;
    if (secondsRemaining <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [pendingData, secondsRemaining]);

  const handleResendOtp = async () => {
    if (!pendingData || secondsRemaining > 0) return;

    setError('');
    setInfo('');
    setIsResending(true);

    try {
      await authApi.resendRegistrationOtp({
        name: pendingData.name,
        email: pendingData.email,
        aadhaarNumber: pendingData.aadhaarNumber,
      });

      savePendingRegistration(pendingData);
      setPendingData(pendingData);
      setSecondsRemaining(120);
      setInfo('A new OTP has been sent to your email.');
    } catch {
      setError('Could not resend OTP right now. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async ({ otp }) => {
    if (!pendingData) return;
    setError('');

    try {
      await authApi.verifyRegistrationOtp({
        email: pendingData.email,
        otp,
      });

      const account = await authApi.createAccount({
        name: pendingData.name,
        email: pendingData.email,
        aadhaarNumber: pendingData.aadhaarNumber,
        password: pendingData.password,
      });

      if (!account?.token || !account?.user?.name) {
        throw new Error('Account created but login data is missing. Please login manually.');
      }

      login({
        ...account.user,
        role: 'citizen',
        token: account.token,
      });

      clearPendingRegistration();
      navigate(ROUTES.CITIZEN_LANDING, { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid OTP or verification failed. Please try again.');
    }
  };

  return (
    <AuthLayout title="Verify OTP" subtitle="Your account will be created only after OTP verification">
      <div className="mb-4 gov-info-note">
        OTP sent to your email: <span className="font-medium">{pendingData?.email}</span>
      </div>

      <div className="mb-4 gov-warn-note">
        {secondsRemaining > 0
          ? `Enter OTP within ${secondsRemaining} seconds.`
          : 'OTP time expired. Please resend a new code.'}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="Enter 6-digit OTP" error={errors.otp?.message} required>
          <TextInput
            maxLength={6}
            placeholder="123456"
            {...register('otp', {
              required: 'OTP is required',
              pattern: { value: /^\d{6}$/, message: 'Enter a valid 6-digit OTP' },
            })}
          />
        </FormField>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {info ? <p className="text-sm text-emerald-700">{info}</p> : null}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Verify OTP & Create Account
        </Button>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={secondsRemaining > 0}
          isLoading={isResending}
          onClick={handleResendOtp}
        >
          Resend OTP
        </Button>

        <p className="text-center text-sm text-slate-600">
          Need to restart signup?{' '}
          <Link to={ROUTES.CITIZEN_SIGNUP} className="gov-link">
            Back to Signup
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}