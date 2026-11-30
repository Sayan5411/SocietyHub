'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Phone, Mail, Home, Loader2, Save, Building2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuthStore } from '@/hooks/useAuth';
import { SocietySelector } from '@/components/auth/SocietySelector';
import type { UserResponse, SocietyResponse, BuildingResponse, FlatResponse } from '@/types';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  society_name: z.string().optional(),
  tower: z.string().optional(),
  flat_number: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { user, setUser, updateUser, checkAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSocietySelector, setShowSocietySelector] = useState(false);
  const [addressData, setAddressData] = useState<{
    society?: SocietyResponse;
    building?: BuildingResponse;
    flat?: FlatResponse;
  }>({});

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: '',
      email: '',
      society_name: '',
      tower: '',
      flat_number: '',
    },
  });

  useEffect(() => {
    const loadUser = async () => {
      try {
        await checkAuth();
        const currentUser = useAuthStore.getState().user;
        if (currentUser) {
          form.reset({
            full_name: currentUser.full_name,
            email: currentUser.email || '',
            society_name: currentUser.society_name || '',
            tower: currentUser.tower || '',
            flat_number: currentUser.flat_number || '',
          });
        }
      } catch {
        router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, [checkAuth, router]);

  const onSubmit = async (data: ProfileFormData) => {
    setSaving(true);
    try {
      const response = await api.patch<UserResponse>('/users/me', data);
      updateUser(response.data);
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSocietySelect = (society: SocietyResponse, building: BuildingResponse, flat: FlatResponse) => {
    setAddressData({ society, building, flat });
    form.setValue('society_name', society.name);
    form.setValue('tower', building.name);
    form.setValue('flat_number', flat.flat_number);
    setShowSocietySelector(false);
    toast.success('Address updated. Save profile to confirm.');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-surface-50 py-12">
      <div className="container-main max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-surface-900">Profile Settings</h1>
          <p className="text-surface-600 mt-1">Manage your personal information and delivery address</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="card space-y-6 p-6" noValidate>
          <div className="border-b border-surface-200 pb-6">
            <h2 className="text-lg font-semibold text-surface-900 flex items-center space-x-2">
              <User className="h-5 w-5 text-primary-600" aria-hidden="true" />
              <span>Personal Information</span>
            </h2>
            <p className="text-sm text-surface-500 mt-1">Your basic profile details</p>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="full_name" className="label">Full Name</label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    {...form.register('full_name')}
                    id="full_name"
                    type="text"
                    className="input pl-10"
                    disabled={saving}
                  />
                </div>
                {form.formState.errors.full_name && (
                  <p className="mt-1 text-sm text-red-600">{form.formState.errors.full_name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="label">Email Address</label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    {...form.register('email')}
                    id="email"
                    type="email"
                    className="input pl-10"
                    disabled={saving}
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="mt-1 text-sm text-red-600">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="label">Phone Number</label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
                  <input
                    id="phone"
                    type="tel"
                    value={user.phone}
                    className="input pl-10 bg-surface-50 cursor-not-allowed"
                    readOnly
                    disabled
                  />
                </div>
                <p className="mt-1 text-xs text-surface-500">Phone number cannot be changed. Contact support if needed.</p>
              </div>
            </div>
          </div>

          <div className="border-b border-surface-200 pb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-surface-900 flex items-center space-x-2">
                  <Building2 className="h-5 w-5 text-primary-600" aria-hidden="true" />
                  <span>Delivery Address</span>
                </h2>
                <p className="text-sm text-surface-500 mt-1">Where we'll deliver your orders</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSocietySelector(true)}
                className="btn-outline flex items-center space-x-2"
                disabled={saving}
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Change Address</span>
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="society_name" className="label">Society / Apartment</label>
                  <input
                    {...form.register('society_name')}
                    id="society_name"
                    type="text"
                    className="input"
                    disabled={saving}
                  />
                </div>
                <div>
                  <label htmlFor="tower" className="label">Tower / Block</label>
                  <input
                    {...form.register('tower')}
                    id="tower"
                    type="text"
                    className="input"
                    disabled={saving}
                  />
                </div>
                <div>
                  <label htmlFor="flat_number" className="label">Flat / Unit</label>
                  <input
                    {...form.register('flat_number')}
                    id="flat_number"
                    type="text"
                    className="input"
                    disabled={saving}
                  />
                </div>
              </div>

              {(addressData.society || user.society_name) && (
                <div className="p-4 rounded-lg bg-primary-50 border border-primary-100">
                  <p className="font-medium text-primary-900">Current Delivery Address</p>
                  <p className="text-sm text-primary-700 mt-1">
                    {addressData.society?.name || user.society_name}
                    {addressData.building?.name || user.tower ? `, ${addressData.building?.name || user.tower}` : ''}
                    {addressData.flat?.flat_number || user.flat_number ? `, Flat ${addressData.flat?.flat_number || user.flat_number}` : ''}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button type="button" onClick={() => router.back()} className="btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary flex items-center space-x-2" disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>

        {showSocietySelector && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-xl">
              <SocietySelector
                onComplete={handleSocietySelect}
                initialStep="invitation"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}