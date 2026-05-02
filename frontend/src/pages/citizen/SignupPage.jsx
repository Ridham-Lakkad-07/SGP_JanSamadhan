import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { AuthLayout } from '../../layouts/AuthLayout';
import { FormField } from '../../components/common/FormField';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { authApi } from '../../services/api/authApi';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';

export function SignupPage() {
  const navigate = useNavigate();
  const { savePendingRegistration } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    aadhaarNumber: '',
    password: '',
    confirmPassword: '',
  });
  
  const [formErrors, setFormErrors] = useState({});
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Full name is required';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.aadhaarNumber.trim()) {
      errors.aadhaarNumber = 'Aadhaar number is required';
    } else if (!/^\d{12}$/.test(formData.aadhaarNumber.trim())) {
      errors.aadhaarNumber = 'Aadhaar number must be 12 digits';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFormErrors({});

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      await authApi.sendRegistrationOtp({
        name: formData.name,
        email: formData.email,
        aadhaarNumber: formData.aadhaarNumber,
      });

      savePendingRegistration({
        name: formData.name,
        email: formData.email,
        aadhaarNumber: formData.aadhaarNumber,
        password: formData.password,
      });

      navigate(ROUTES.OTP_VERIFY);
    } catch (err) {
      setError(err?.message || 'Unable to send OTP currently. Please retry in a few moments.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Citizen Registration" subtitle="Create your grievance account with verified email access">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField label="Full Name" error={formErrors.name}>
          <TextInput
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter full name"
            autoComplete="name"
          />
        </FormField>

        <FormField label="Email Address" error={formErrors.email}>
          <TextInput
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email address"
            autoComplete="email"
          />
        </FormField>

        <FormField label="Aadhaar Number" error={formErrors.aadhaarNumber}>
          <TextInput
            name="aadhaarNumber"
            value={formData.aadhaarNumber}
            onChange={handleChange}
            placeholder="Enter 12-digit Aadhaar"
            maxLength={12}
            inputMode="numeric"
          />
        </FormField>

        <FormField label="Password" error={formErrors.password}>
          <TextInput
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a strong password"
            autoComplete="new-password"
          />
        </FormField>

        <FormField label="Confirm Password" error={formErrors.confirmPassword}>
          <TextInput
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter password"
            autoComplete="new-password"
          />
        </FormField>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Send OTP
        </Button>

        <p className="gov-info-note">
          OTP will be sent to your registered email address for secure account creation.
        </p>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to={ROUTES.CITIZEN_LOGIN} className="gov-link">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
