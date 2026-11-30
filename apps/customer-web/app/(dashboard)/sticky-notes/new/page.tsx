'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Camera, Image, Loader2, Save, StickyNote } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';

const stickyNoteSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().min(10, 'Please provide more details').max(1000),
  quantity: z.string().min(1, 'Quantity is required').max(50),
  preferred_brand: z.string().max(100).optional(),
  instructions: z.string().max(500).optional(),
});

type StickyNoteFormData = z.infer<typeof stickyNoteSchema>;

export default function NewStickyNotePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const form = useForm<StickyNoteFormData>({
    resolver: zodResolver(stickyNoteSchema),
    defaultValues: {
      title: '',
      description: '',
      quantity: '',
      preferred_brand: '',
      instructions: '',
    },
  });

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

  const onSubmit = async (data: StickyNoteFormData) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('quantity', data.quantity);
      if (data.preferred_brand) formData.append('preferred_brand', data.preferred_brand);
      if (data.instructions) formData.append('instructions', data.instructions);
      
      images.forEach((image) => {
        formData.append('images', image);
      });

      const response = await api.post('/custom-requests', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      toast.success('Sticky Note submitted successfully!');
      router.push(`/sticky-notes/${response.data.id}`);
    } catch {
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 py-8">
      <div className="container-main max-w-3xl">
        <Link href="/sticky-notes" className="mb-6 inline-flex items-center space-x-2 text-surface-600 hover:text-surface-900">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Sticky Notes</span>
        </Link>

        <div className="mb-8">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <StickyNote className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-surface-900">Create Sticky Note</h1>
              <p className="text-surface-600 mt-1">
                Request products not in our catalogue. We'll find suppliers and send you a quotation.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="card p-6 space-y-6" noValidate>
          <div className="space-y-2">
            <label htmlFor="title" className="label">Title <span className="text-red-500">*</span></label>
            <input
              {...form.register('title')}
              id="title"
              type="text"
              placeholder="e.g., Floor Cleaner, Specialty Coffee, Baby Diapers"
              className="input"
              disabled={isSubmitting}
            />
            {form.formState.errors.title && (
              <p className="text-sm text-red-600">{form.formState.errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="label">Description <span className="text-red-500">*</span></label>
            <textarea
              {...form.register('description')}
              id="description"
              rows={4}
              placeholder="Describe what you need in detail. Include any specific requirements, variants, or preferences."
              className="input resize-none"
              disabled={isSubmitting}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-red-600">{form.formState.errors.description.message}</p>
            )}
            <p className="text-xs text-surface-500">Be as specific as possible to help us find the right product.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="quantity" className="label">Quantity <span className="text-red-500">*</span></label>
              <input
                {...form.register('quantity')}
                id="quantity"
                type="text"
                placeholder="e.g., 2 litre, 500 gm, 1 pack, 5 kg"
                className="input"
                disabled={isSubmitting}
              />
              {form.formState.errors.quantity && (
                <p className="text-sm text-red-600">{form.formState.errors.quantity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="preferred_brand" className="label">Preferred Brand (Optional)</label>
              <input
                {...form.register('preferred_brand')}
                id="preferred_brand"
                type="text"
                placeholder="e.g., Lizol, Blue Tokai, Pampers"
                className="input"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="instructions" className="label">Additional Instructions (Optional)</label>
            <textarea
              {...form.register('instructions')}
              id="instructions"
              rows={3}
              placeholder="e.g., Please arrange by tomorrow, Whole beans preferred, Size M only"
              className="input resize-none"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <label className="label">Reference Images (Optional, max 5)</label>
            <div className="flex flex-wrap gap-2">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative h-20 w-20 rounded-lg overflow-hidden">
                  <img src={preview} alt={`Reference ${index + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white hover:bg-black/70"
                    aria-label="Remove image"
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
            <p className="text-xs text-surface-500">Upload product photos, labels, or reference images (max 5MB each)</p>
          </div>

          <div className="pt-4 border-t border-surface-200 flex justify-end space-x-3">
            <Link href="/sticky-notes" className="btn-secondary" disabled={isSubmitting}>
              Cancel
            </Link>
            <button type="submit" className="btn-primary flex items-center space-x-2" disabled={isSubmitting}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Request'}</span>
            </button>
          </div>
        </form>

        <div className="mt-8 card p-6">
          <h3 className="font-medium text-surface-900 mb-4">How it works</h3>
          <div className="space-y-3 text-sm text-surface-600">
            <div className="flex items-start space-x-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600 text-xs font-bold">1</span>
              <span>You submit a request with product details, quantity, and preferred brand</span>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600 text-xs font-bold">2</span>
              <span>Our operations team searches verified suppliers and negotiates prices</span>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600 text-xs font-bold">3</span>
              <span>You receive a quotation with options - approve only what you want</span>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600 text-xs font-bold">4</span>
              <span>We procure, quality-check, and deliver to your doorstep</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { X } from 'lucide-react';