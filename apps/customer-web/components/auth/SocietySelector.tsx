'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Building2, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import type { SocietyResponse, BuildingResponse, FlatResponse } from '@/types';

const invitationSchema = z.object({
  invitation_code: z.string().min(1, 'Invitation code is required'),
});

type InvitationFormData = z.infer<typeof invitationSchema>;

const societySearchSchema = z.object({
  city: z.string().optional(),
  society_name: z.string().optional(),
});

type SocietySearchFormData = z.infer<typeof societySearchSchema>;

interface SocietySelectorProps {
  onComplete: (society: SocietyResponse, building: BuildingResponse, flat: FlatResponse) => void;
  initialStep?: 'invitation' | 'search';
}

export function SocietySelector({ onComplete, initialStep = 'invitation' }: SocietySelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<'invitation' | 'search' | 'building' | 'flat'>(initialStep);
  const [isLoading, setIsLoading] = useState(false);
  const [societies, setSocieties] = useState<SocietyResponse[]>([]);
  const [buildings, setBuildings] = useState<BuildingResponse[]>([]);
  const [flats, setFlats] = useState<FlatResponse[]>([]);
  const [selectedSociety, setSelectedSociety] = useState<SocietyResponse | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingResponse | null>(null);
  const [selectedFlat, setSelectedFlat] = useState<FlatResponse | null>(null);

  const invitationForm = useForm<InvitationFormData>({
    resolver: zodResolver(invitationSchema),
    defaultValues: { invitation_code: '' },
  });

  const searchForm = useForm<SocietySearchFormData>({
    resolver: zodResolver(societySearchSchema),
    defaultValues: { city: '', society_name: '' },
  });

  const handleInvitationSubmit = async (data: InvitationFormData) => {
    setIsLoading(true);
    try {
      const response = await api.post<{ society: SocietyResponse; building: BuildingResponse; flat: FlatResponse }>(
        '/communities/invitation-codes/validate',
        { code: data.invitation_code }
      );
      const { society, building, flat } = response.data;
      onComplete(society, building, flat);
      toast.success('Society verified successfully!');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { detail?: string } } };
      toast.error(err.response?.data?.detail || 'Invalid invitation code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearchSubmit = async (data: SocietySearchFormData) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (data.city) params.append('city', data.city);
      if (data.society_name) params.append('city', data.society_name); // Using city param for search
      
      const response = await api.get<SocietyResponse[]>(`/communities/societies?${params.toString()}`);
      setSocieties(response.data);
      if (response.data.length === 0) {
        toast('No societies found for your search');
      }
    } catch {
      toast.error('Failed to search societies');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocietySelect = async (society: SocietyResponse) => {
    setSelectedSociety(society);
    setIsLoading(true);
    try {
      const response = await api.get<BuildingResponse[]>(`/communities/societies/${society.id}/buildings`);
      setBuildings(response.data);
      setStep('building');
    } catch {
      toast.error('Failed to load buildings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuildingSelect = async (building: BuildingResponse) => {
    setSelectedBuilding(building);
    setIsLoading(true);
    try {
      const response = await api.get<FlatResponse[]>(`/communities/buildings/${building.id}/flats`);
      setFlats(response.data);
      setStep('flat');
    } catch {
      toast.error('Failed to load flats');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFlatSelect = (flat: FlatResponse) => {
    if (!selectedSociety || !selectedBuilding) return;
    onComplete(selectedSociety, selectedBuilding, flat);
    toast.success('Address selected successfully!');
  };

  const renderInvitationStep = () => (
    <form onSubmit={invitationForm.handleSubmit(handleInvitationSubmit)} className="space-y-4" noValidate>
      <div className="text-center space-y-2">
        <Building2 className="mx-auto h-12 w-12 text-primary-600" aria-hidden="true" />
        <h3 className="text-lg font-semibold text-surface-900">Use Invitation Code</h3>
        <p className="text-sm text-surface-600">
          Enter the invitation code provided by your society administrator
        </p>
      </div>

      <div>
        <label htmlFor="invitation_code" className="label">
          Invitation Code
        </label>
        <div className="relative mt-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-surface-400" aria-hidden="true" />
          <input
            {...invitationForm.register('invitation_code')}
            id="invitation_code"
            type="text"
            placeholder="e.g., ABC123XYZ"
            className="input pl-10 text-uppercase tracking-wider"
            autoComplete="off"
            disabled={isLoading}
          />
        </div>
        {invitationForm.formState.errors.invitation_code && (
          <p className="mt-1 text-sm text-red-600" role="alert">
            {invitationForm.formState.errors.invitation_code.message}
          </p>
        )}
      </div>

      <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
        {isLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : 'Verify Code'}
      </button>

      <button
        type="button"
        onClick={() => setStep('search')}
        className="btn-ghost w-full"
        disabled={isLoading}
      >
        Or find your society manually
      </button>
    </form>
  );

  const renderSearchStep = () => (
    <div className="space-y-4">
      <form onSubmit={searchForm.handleSubmit(handleSearchSubmit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="city" className="label">City</label>
            <input
              {...searchForm.register('city')}
              id="city"
              type="text"
              placeholder="Mumbai, Delhi, Bangalore..."
              className="input mt-1"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="society_name" className="label">Society Name (Optional)</label>
            <input
              {...searchForm.register('society_name')}
              id="society_name"
              type="text"
              placeholder="Sunrise Apartments"
              className="input mt-1"
              disabled={isLoading}
            />
          </div>
        </div>

        <button type="submit" className="btn-primary w-full py-3" disabled={isLoading}>
          {isLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : 'Search'}
        </button>
      </form>

      {societies.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          <p className="text-sm font-medium text-surface-900">Select your society:</p>
          {societies.map((society) => (
            <button
              key={society.id}
              onClick={() => handleSocietySelect(society)}
              className="w-full text-left p-3 rounded-lg border border-surface-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
              disabled={isLoading}
            >
              <p className="font-medium text-surface-900">{society.name}</p>
              <p className="text-sm text-surface-500">
                {society.address_line1}, {society.city}, {society.state} - {society.pincode}
              </p>
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setStep('invitation')}
        className="btn-ghost w-full"
        disabled={isLoading}
      >
        Use invitation code instead
      </button>
    </div>
  );

  const renderBuildingStep = () => (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 text-sm text-surface-600">
        <Building2 className="h-4 w-4" aria-hidden="true" />
        <span>Selected: {selectedSociety?.name}</span>
      </div>

      <p className="text-sm text-surface-600">Select your building/tower:</p>

      {buildings.length === 0 ? (
        <div className="text-center py-8 text-surface-500">
          No buildings found for this society.
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {buildings.map((building) => (
            <button
              key={building.id}
              onClick={() => handleBuildingSelect(building)}
              className="w-full text-left p-3 rounded-lg border border-surface-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
              disabled={isLoading}
            >
              <p className="font-medium text-surface-900">{building.name}</p>
              {building.display_name && (
                <p className="text-sm text-surface-500">{building.display_name}</p>
              )}
              {building.floors > 0 && (
                <p className="text-xs text-surface-400">{building.floors} floors</p>
              )}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => { setStep('search'); setSelectedSociety(null); }}
        className="btn-ghost w-full"
        disabled={isLoading}
      >
        Back to society search
      </button>
    </div>
  );

  const renderFlatStep = () => (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 text-sm text-surface-600 flex-wrap">
        <Building2 className="h-4 w-4" aria-hidden="true" />
        <span>{selectedSociety?.name}</span>
        <span>/</span>
        <span>{selectedBuilding?.name}</span>
      </div>

      <p className="text-sm text-surface-600">Select your flat/unit:</p>

      {flats.length === 0 ? (
        <div className="text-center py-8 text-surface-500">
          No flats found for this building.
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {flats.map((flat) => (
            <button
              key={flat.id}
              onClick={() => handleFlatSelect(flat)}
              className="w-full text-left p-3 rounded-lg border border-surface-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
              disabled={isLoading}
            >
              <div className="flex items-center justify-between">
                <p className="font-medium text-surface-900">Flat {flat.flat_number}</p>
                <CheckCircle className="h-5 w-5 text-primary-600" aria-hidden="true" />
              </div>
              {flat.floor > 0 && (
                <p className="text-sm text-surface-500">Floor {flat.floor}</p>
              )}
              {flat.bhk && (
                <p className="text-xs text-surface-400">{flat.bhk} BHK</p>
              )}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => { setStep('building'); setSelectedBuilding(null); }}
        className="btn-ghost w-full"
        disabled={isLoading}
      >
        Back to building selection
      </button>
    </div>
  );

  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-center space-x-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
          <Building2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-surface-900">Select Your Society</h2>
          <p className="text-sm text-surface-600">
            Choose your apartment society to enable delivery to your doorstep
          </p>
        </div>
      </div>

      {step === 'invitation' && renderInvitationStep()}
      {step === 'search' && renderSearchStep()}
      {step === 'building' && renderBuildingStep()}
      {step === 'flat' && renderFlatStep()}
    </div>
  );
}