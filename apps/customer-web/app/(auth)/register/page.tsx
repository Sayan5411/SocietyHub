'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { User, Phone, Mail, Home, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/hooks/useAuth';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().min(10, 'Please enter a valid phone number').max(15),
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  societyName: z.string().min(2, 'Society name is required').max(100),
  tower: z.string().optional(),
  flatNumber: z.string().min(1, 'Flat number is required').max(20),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  confirmPassword: z.string().optional(),
}).refine((data) => !data.password || data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, verifyOTP } = useAuthStore();

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [phone, setPhone] = useState('');
  const [formData, setFormData] = useState<Partial<RegisterFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const redirectTo = searchParams.get('redirect') || '/';

  const detailsForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      societyName: '',
      tower: '',
      flatNumber: '',
      password: '',
      confirmPassword: '',
    },
  });

  const otpForm = useForm<{ otp: string }>({
    resolver: zodResolver(z.object({ otp: z.string().length(6, 'OTP must be 6 digits') })),
    defaultValues: { otp: '' },
  });

  const handleDetailsSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      const response = await login(data.phone);
      if (response.success) {
        setPhone(data.phone);
        setFormData(data);
        setStep('otp');
        toast.success('OTP sent successfully');
        startResendCooldown();
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error('Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOTPSubmit = async (data: { otp: string }) => {
    setIsLoading(true);
    try {
      const response = await verifyOTP(phone, data.otp);
      if (response.success) {
        toast.success('Account created successfully!');
        router.push(redirectTo);
        router.refresh();
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error('Failed to verify OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const startResendCooldown = () => {
    setResendCooldown(60);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsLoading(true);
    try {
      const response = await login(phone);
      if (response.success) {
        toast.success('OTP resent successfully');
        startResendCooldown();
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error('Failed to resend OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600">
              <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-surface-900">SocietyHub</span>
          </Link>
          <h1 className="text-2xl font-bold text-surface-900">Create your account</h1>
          <p className="mt-2 text-surface-600">
            {step === 'details' ? 'Enter your details to get started' : `Enter the 6-digit OTP sent to ${phone}`}
          </p>
        </div>

        <div className="card p-6 space-y-6">
          {step === 'details' ? (
            <form onSubmit={detailsForm.handleSubmit(handleDetailsSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="fullName" className="label">
                  Full Name
                </label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    {...detailsForm.register('fullName')}
                    id="fullName"
                    type="text"
                    placeholder="John Doe"
                    className="input pl-10"
                    autoComplete="name"
                    disabled={isLoading}
                  />
                </div>
                {detailsForm.formState.errors.fullName && (
                  <p className="mt-1 text-sm text-red-600" role="alert">
                    {detailsForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="label">
                  Phone Number
                </label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    {...detailsForm.register('phone')}
                    id="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="input pl-10"
                    inputMode="tel"
                    autoComplete="tel"
                    disabled={isLoading}
                  />
                </div>
                {detailsForm.formState.errors.phone && (
                  <p className="mt-1 text-sm text-red-600" role="alert">
                    {detailsForm.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="label">
                  Email (Optional)
                </label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    {...detailsForm.register('email')}
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    className="input pl-10"
                    autoComplete="email"
                    disabled={isLoading}
                  />
                </div>
                {detailsForm.formState.errors.email && (
                  <p className="mt-1 text-sm text-red-600" role="alert">
                    {detailsForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="border-t border-surface-200 pt-4 mt-2">
                <h3 className="text-sm font-medium text-surface-900 mb-4">Delivery Address</h3>

                <div>
                  <label htmlFor="societyName" className="label">
                    Society / Apartment Name
                  </label>
                  <div className="relative mt-1">
                    <Home className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                    <input
                      {...detailsForm.register('societyName')}
                      id="societyName"
                      type="text"
                      placeholder="Sunrise Apartments"
                      className="input pl-10"
                      disabled={isLoading}
                    />
                  </div>
                  {detailsForm.formState.errors.societyName && (
                    <p className="mt-1 text-sm text-red-600" role="alert">
                      {detailsForm.formState.errors.societyName.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="tower" className="label">
                      Tower / Block (Optional)
                    </label>
                    <input
                      {...detailsForm.register('tower')}
                      id="tower"
                      type="text"
                      placeholder="Tower A"
                      className="input mt-1"
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label htmlFor="flatNumber" className="label">
                      Flat / Unit Number
                    </label>
                    <input
                      {...detailsForm.register('flatNumber')}
                      id="flatNumber"
                      type="text"
                      placeholder="101"
                      className="input mt-1"
                      disabled={isLoading}
                    />
                    {detailsForm.formState.errors.flatNumber && (
                      <p className="mt-1 text-sm text-red-600" role="alert">
                        {detailsForm.formState.errors.flatNumber.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-surface-200 pt-4 mt-2">
                <h3 className="text-sm font-medium text-surface-900 mb-4">Set Password (Optional)</h3>
                <p className="text-xs text-surface-500 mb-3">You can login with just OTP. Password is optional for added security.</p>

                <div>
                  <label htmlFor="password" className="label">
                    Password
                  </label>
                  <input
                    {...detailsForm.register('password')}
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="input mt-1"
                    autoComplete="new-password"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="label">
                    Confirm Password
                  </label>
                  <input
                    {...detailsForm.register('confirmPassword')}
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    className="input mt-1"
                    autoComplete="new-password"
                    disabled={isLoading}
                  />
                  {detailsForm.formState.errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600" role="alert">
                      {detailsForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  'Send OTP & Continue'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={otpForm.handleSubmit(handleOTPSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="otp" className="label">
                  OTP Code
                </label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    {...otpForm.register('otp')}
                    id="otp"
                    type="text"
                    placeholder="123456"
                    className="input pl-10 text-center tracking-widest text-lg"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={isLoading}
                  />
                </div>
                {otpForm.formState.errors.otp && (
                  <p className="mt-1 text-sm text-red-600" role="alert">
                    {otpForm.formState.errors.otp.message}
                  </p>
                )}
              </div>

              <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  'Verify & Create Account'
                )}
              </button>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="text-sm text-surface-600 hover:text-surface-900"
                >
                  Change details
                </button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || isLoading}
                  className="text-sm font-medium text-primary-600 hover:text-primary-700 disabled:text-surface-400"
                >
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-surface-600">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-primary-600 hover:text-primary-700">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}