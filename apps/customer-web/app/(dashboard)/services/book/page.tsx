'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar, Clock, Camera, Loader2, Save, ArrowLeft, Wrench, Droplets, Zap, Snowflake, Box, Hammer } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import type { ServiceCategory } from '@/types';

const bookingSchema = z.object({
  service_category_id: z.string().min(1, 'Please select a service category'),
  description: z.string().min(20, 'Please describe the problem in detail (min 20 characters)').max(1000),
  preferred_date: z.string().min(1, 'Preferred date is required'),
  preferred_time_slot: z.string().min(1, 'Preferred time slot is required'),
});

type BookingFormData = z.infer<typeof bookingSchema>;

const serviceCategories: ServiceCategory[] = [
  { id: '1', name: 'Plumbing', description: 'Leaks, pipe repairs, faucet installation, drainage issues', icon: 'Droplets', is_active: true },
  { id: '2', name: 'Electrical Repairs', description: 'Wiring, switches, outlets, lighting, fan installation', icon: 'Zap', is_active: true },
  { id: '3', name: 'AC Repair & Servicing', description: 'AC repair, gas refill, maintenance, installation', icon: 'Snowflake', is_active: true },
  { id: '4', name: 'Refrigerator Repair', description: 'Cooling issues, compressor, defrost, noise problems', icon: 'Box', is_active: true },
  { id: '5', name: 'Washing Machine Repair', description: 'Drum, motor, drainage, spin cycle issues', icon: 'Wrench', is_active: true },
  { id: '6', name: 'Carpentry', description: 'Furniture repair, door/window fixing, shelf installation', icon: 'Hammer', is_active: true },
];

const timeSlots = [
  '08:00-10:00',
  '10:00-12:00',
  '12:00-14:00',
  '14:00-16:00',
  '16:00-18:00',
];

const iconMap = {
  Droplets,
  Zap,
  Snowflake,
  Box,
  Wrench,
  Hammer,
};

export default function BookServicePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      service_category_id: searchParams.get('category') || '',
      description: '',
      preferred_date: '',
      preferred_time_slot: '',
    },
  });

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter((file) => file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024);
    
    if (validFiles.length !== files.length) {
      toast.error('Only image files up to 5MB are allowed');
    }
    
    const newImages = [...images, ...validFiles].slice(0, 5);
    setImages(newImages);
    
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreviews((prev) => [...prev, event.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: BookingFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('service_category_id', data.service_category_id);
      formData.append('description', data.description);
      formData.append('preferred_date', data.preferred_date);
      formData.append('preferred_time_slot', data.preferred_time_slot);
      
      images.forEach((image) => {
        formData.append('images', image);
      });

      const response = await api.post('/service-bookings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      toast.success('Service booked successfully! Our team will review and assign a professional.');
      router.push(`/services/${response.data.id}`);
    } catch {
      toast.error('Failed to book service. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 py-8">
      <div className="container-main max-w-3xl">
        <Link href="/services" className="mb-6 inline-flex items-center space-x-2 text-surface-600 hover:text-surface-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Services</span>
        </Link>

        <div className="mb-8">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
              <Wrench className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-surface-900">Book a Service</h1>
              <p className="text-surface-600 mt-1">
                Select a service category, describe the problem, and choose your preferred time
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="card p-6 space-y-6" noValidate>
          <div className="space-y-2">
            <label className="label">Service Category <span className="text-red-500">*</span></label>
            <div className="grid gap-3 sm:grid-cols-2">
              {serviceCategories.map((category) => {
                const Icon = iconMap[category.icon as keyof typeof iconMap] || Wrench;
                const isSelected = form.watch('service_category_id') === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => form.setValue('service_category_id', category.id)}
                    className={cn(
                      'relative p-4 rounded-lg border-2 transition-all text-left',
                      isSelected
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-surface-200 hover:border-primary-300'
                    )}
                    aria-pressed={isSelected}
                  >
                    <input
                      type="radio"
                      name="service_category_id"
                      value={category.id}
                      checked={isSelected}
                      onChange={() => form.setValue('service_category_id', category.id)}
                      className="sr-only"
                      aria-label={category.name}
                    />
                    <div className="flex items-start space-x-3">
                      <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg shrink-0', isSelected ? 'bg-primary-100 text-primary-600' : 'bg-surface-100 text-surface-600')}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn('font-medium', isSelected ? 'text-primary-900' : 'text-surface-900')}>
                          {category.name}
                        </p>
                        <p className={cn('text-sm truncate', isSelected ? 'text-primary-700' : 'text-surface-500')}>
                          {category.description}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            {form.formState.errors.service_category_id && (
              <p className="text-sm text-red-600">{form.formState.errors.service_category_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="label">Describe the Problem <span className="text-red-500">*</span></label>
            <textarea
              {...form.register('description')}
              id="description"
              rows={4}
              placeholder="Describe the issue in detail. Example: 'AC not cooling properly, making loud noise from outdoor unit. 1.5 ton split AC, 3 years old.'"
              className="input resize-none"
              disabled={isSubmitting}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>
            )}
            <p className="text-xs text-surface-500">Be specific - include brand, model, age, and symptoms</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="preferred_date" className="label">Preferred Date <span className="text-red-500">*</span></label>
              <input
                {...form.register('preferred_date')}
                id="preferred_date"
                type="date"
                min={minDateStr}
                className="input"
                disabled={isSubmitting}
              />
              {form.formState.errors.preferred_date && (
                <p className="text-sm text-red-600">{form.formState.errors.preferred_date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="preferred_time_slot" className="label">Preferred Time Slot <span className="text-red-500">*</span></label>
              <select
                {...form.register('preferred_time_slot')}
                id="preferred_time_slot"
                className="input"
                disabled={isSubmitting}
              >
                <option value="">Select time slot</option>
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
              {form.formState.errors.preferred_time_slot && (
                <p className="text-sm text-red-600">{form.formState.errors.preferred_time_slot.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="label">Photos (Optional, max 5)</label>
            <div className="flex flex-wrap gap-2">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative h-20 w-20 rounded-lg overflow-hidden">
                  <img src={preview} alt={`Problem photo ${index + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white hover:bg-black/70"
                    aria-label="Remove photo"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
              {images.length < 5 && (
                <label className="relative h-20 w-20 rounded-lg border-2 border-dashed border-surface-300 cursor-pointer hover:border-primary-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    disabled={isSubmitting}
                    multiple
                  />
                  <div className="flex h-full w-full items-center justify-center flex-col space-y-1 text-surface-500">
                    <Camera className="h-6 w-6" aria-hidden="true" />
                    <span className="text-xs">Add Photo</span>
                  </div>
                </label>
              )}
            </div>
            <p className="text-xs text-surface-500">Upload photos of the issue (max 5MB each)</p>
          </div>

          <div className="pt-4 border-t border-surface-200">
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-100 mb-4">
              <h4 className="font-medium text-amber-900 mb-2">Important Notes</h4>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• Inspection fee (₹199-₹299) applies and is charged upon technician visit</li>
                <li>• Repair quotation requires your approval before any chargeable work begins</li>
                <li>• Professionals are verified and background-checked</li>
                <li>• Same-day service subject to availability</li>
              </ul>
            </div>

            <div className="flex justify-end space-x-3">
              <Link href="/services" className="btn-secondary" disabled={isSubmitting}>
                Cancel
              </Link>
              <button type="submit" className="btn-primary flex items-center space-x-2" disabled={isSubmitting}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Booking...' : 'Book Service'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
import { Check, X } from 'lucide-react';