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

export function OfficerLoginPage() {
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
      const response = await authApi.officerLogin(values);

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
      setError(err?.message || 'Officer login failed. Please check credentials.');
    }
  };

  const onOtpSubmit = async (values) => {
    setError('');
    try {
      const response = await authApi.verifyOfficerLoginOtp({
        otp: values.otp,
        email: identifier.includes('@') ? identifier : undefined,
        phone: identifier.includes('@') ? undefined : identifier,
      });

      if (!response?.token || !response?.user?.name) {
        throw new Error('Login response is incomplete. Please contact support.');
      }

      login({
        ...response.user,
        role: 'officer',
        token: response.token,
      });
      navigate(ROUTES.OFFICER_DASHBOARD);
    } catch (err) {
      setError(err?.message || 'OTP verification failed. Please try again.');
    }
  };

  const handleResendOtp = async () => {
    setError('');
    try {
      const response = await authApi.officerLogin({ identifier, password });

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
    <AuthLayout title="Officer Login" subtitle="Manage assigned complaints">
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
            placeholder="Enter password"
            {...register('password', { required: 'Password is required' })}
          />
        </FormField>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Login as Officer
        </Button>

            <p className="text-center text-sm text-slate-600">
              Admin login?{' '}
              <Link to={ROUTES.ADMIN_LOGIN} className="gov-link">
                Go to Admin Login
              </Link>
            </p>
            <p className="text-center text-sm text-slate-600">
              First time here?{' '}
              <Link className="font-semibold text-sky-700 hover:text-sky-800" to={ROUTES.OFFICER_REGISTER}>
                Register with invitation token
              </Link>
            </p>
      </form>
    </AuthLayout>
  );
}
