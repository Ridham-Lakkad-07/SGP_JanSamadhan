import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { authApi } from '../../services/api/authApi';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [step, setStep] = useState('credentials'); // 'credentials' or 'otp'
  const [otpToken, setOtpToken] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [expiresInSeconds, setExpiresInSeconds] = useState(0);
  const [otpTimer, setOtpTimer] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset: resetCredentialsForm,
  } = useForm({
    defaultValues: { identifier: '', password: '' },
  });

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors, isSubmitting: isOtpSubmitting },
    reset: resetOtpForm,
  } = useForm({
    defaultValues: { otp: '' },
  });

  // OTP timer effect
  const handleOtpTimer = (seconds) => {
    setOtpTimer(seconds);
    const interval = setInterval(() => {
      setOtpTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const onCredentialsSubmit = async (values) => {
    setError('');
    try {
      const response = await authApi.citizenLogin(values);

      if (!response?.otpToken) {
        throw new Error('OTP generation failed. Please try again.');
      }

      setOtpToken(response.otpToken);
      setIdentifier(values.identifier);
      setPassword(values.password);
      setExpiresInSeconds(response.expiresInSeconds || 600);
      handleOtpTimer(response.expiresInSeconds || 600);
      setStep('otp');
      resetOtpForm();

      // Show debug OTP if available (dev only)
      if (response?.debugOtp) {
        console.log('Debug OTP:', response.debugOtp);
      }
    } catch (err) {
      setError(err?.message || 'Unable to process login. Please check your credentials.');
    }
  };

  const onOtpSubmit = async (values) => {
    setError('');
    try {
      const response = await authApi.verifyCitizenLoginOtp({
        otp: values.otp,
        identifier,
      });

      if (!response?.token || !response?.user?.name) {
        throw new Error('Login response is incomplete. Please contact support.');
      }

      login({
        ...response.user,
        role: 'citizen',
        token: response.token,
      });
      navigate(ROUTES.CITIZEN_LANDING);
    } catch (err) {
      setError(err?.message || 'OTP verification failed. Please try again.');
    }
  };

  const handleResendOtp = async () => {
    setError('');
    try {
      const response = await authApi.citizenLogin({ identifier, password });

      if (!response?.otpToken) {
        throw new Error('Failed to resend OTP. Please try again.');
      }

      setOtpToken(response.otpToken);
      setExpiresInSeconds(response.expiresInSeconds || 600);
      handleOtpTimer(response.expiresInSeconds || 600);
      resetOtpForm();
    } catch (err) {
      setError(err?.message || 'Failed to resend OTP. Please try again.');
    }
  };

  const handleBackToCredentials = () => {
    setStep('credentials');
    setOtpToken('');
    setError('');
    setPassword('');
    resetCredentialsForm();
    resetOtpForm();
  };

  if (step === 'otp') {
    return (
      <AuthLayout title="Verify OTP" subtitle="Enter the OTP sent to your email">
        <form onSubmit={handleOtpSubmit(onOtpSubmit)} className="space-y-4">
          <p className="text-sm text-slate-600">
            We've sent an OTP to your email address
          </p>

          <FormField label="Enter OTP" error={otpErrors.otp?.message} required>
            <TextInput
              placeholder="000000"
              maxLength="6"
              {...registerOtp('otp', {
                required: 'OTP is required',
                pattern: {
                  value: /^\d{6}$/,
                  message: 'OTP must be 6 digits',
                },
              })}
            />
          </FormField>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="text-sm text-slate-600">
            OTP expires in: {Math.floor(otpTimer / 60)}:{(otpTimer % 60).toString().padStart(2, '0')}
          </div>

          <Button type="submit" className="w-full" isLoading={isOtpSubmitting}>
            Verify OTP
          </Button>

          <button
            type="button"
            onClick={handleResendOtp}
            disabled={otpTimer > 300} // Disable resend until 5 minutes passed
            className="w-full text-sm text-blue-600 hover:text-blue-800 disabled:text-slate-400 disabled:cursor-not-allowed"
          >
            Resend OTP
          </button>

          <button
            type="button"
            onClick={handleBackToCredentials}
            className="w-full text-sm text-slate-600 hover:text-slate-800"
          >
            Back to Login
          </button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Citizen Login" subtitle="Access your complaint dashboard">
      <form onSubmit={handleSubmit(onCredentialsSubmit)} className="space-y-4">
        <FormField label="Phone or Email" error={errors.identifier?.message} required>
          <TextInput
            placeholder="Enter phone number or email"
            {...register('identifier', { required: 'Phone or email is required' })}
          />
        </FormField>

        <FormField label="Password" error={errors.password?.message} required>
          <TextInput
            type="password"
            placeholder="Enter your password"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 3, message: 'Minimum 3 characters required' },
            })}
          />
        </FormField>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Login
        </Button>

        <p className="text-center text-sm text-slate-600">
          New user?{' '}
          <Link to={ROUTES.CITIZEN_SIGNUP} className="gov-link">
            Create account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}