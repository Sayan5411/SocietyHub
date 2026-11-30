'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Mail, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/hooks/useAuth';

const phoneSchema = z.object({
  phone: z.string().min(10, 'Please enter a valid phone number').max(15),
});

type PhoneFormData = z.infer<typeof phoneSchema>;

const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

type OTPFormData = z.infer<typeof otpSchema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, verifyOTP } = useAuthStore();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: '' },
  });

  const otpForm = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  const redirectTo = searchParams.get('redirect') || '/';

  const handlePhoneSubmit = async (data: PhoneFormData) => {
    setIsLoading(true);
    try {
      const response = await login(data.phone);
      if (response.success) {
        setPhone(data.phone);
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

  const handleOTPSubmit = async (data: OTPFormData) => {
    setIsLoading(true);
    try {
      const response = await verifyOTP(phone, data.otp);
      if (response.success) {
        toast.success('Welcome back!');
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
          <h1 className="text-2xl font-bold text-surface-900">Welcome back</h1>
          <p className="mt-2 text-surface-600">
            {step === 'phone' ? 'Enter your phone number to receive an OTP' : `Enter the 6-digit OTP sent to ${phone}`}
          </p>
        </div>

        <div className="card p-6 space-y-6">
          {step === 'phone' ? (
            <form onSubmit={phoneForm.handleSubmit(handlePhoneSubmit)} className="space-y-4" noValidate>
              <div>
                <label htmlFor="phone" className="label">
                  Phone Number
                </label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    {...phoneForm.register('phone')}
                    id="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="input pl-10"
                    inputMode="tel"
                    autoComplete="tel"
                    disabled={isLoading}
                  />
                </div>
                {phoneForm.formState.errors.phone && (
                  <p className="mt-1 text-sm text-red-600" role="alert">
                    {phoneForm.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mx-auto h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  'Send OTP'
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
                  'Verify & Login'
                )}
              </button>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="text-sm text-surface-600 hover:text-surface-900"
                >
                  Change phone number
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

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-surface-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-2 text-surface-500">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="btn-outline" disabled>
              <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/></svg>
              <span>Google</span>
            </button>
            <button className="btn-outline" disabled>
              <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.605-.015 2.896-.015 3.286 0 .318.21.69.825.57C20.565 21.795 24 17.3 24 12c0-6.63-5.37-12-12-12z"/></svg>
              <span>GitHub</span>
            </button>
          </div>

          <p className="text-center text-sm text-surface-600">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-medium text-primary-600 hover:text-primary-700">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}