'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Wrench, Droplets, Zap, Snowflake, Hammer, Box, Plus, Clock, CheckCircle, AlertCircle, Eye, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { ServiceBooking, ServiceBookingStatus } from '@/types';

const mockBookings: ServiceBooking[] = [
  {
    id: '1',
    service_category_id: '1',
    service_category_name: 'AC Repair & Servicing',
    description: 'AC not cooling properly, making noise',
    images: [],
    preferred_date: '2024-01-16',
    preferred_time_slot: '10:00-12:00',
    status: 'professional_assigned',
    technician: {
      id: '1',
      full_name: 'Rajesh Kumar',
      phone: '+919876543210',
      skills: ['AC Repair', 'Refrigerator Repair'],
      rating: 4.8,
      total_jobs: 127,
    },
    quotation: {
      id: '1',
      booking_id: '1',
      inspection_fee: 299,
      labor_cost: 800,
      parts_cost: 1200,
      total_cost: 2299,
      description: 'Compressor replacement needed',
      status: 'approved',
      created_at: '2024-01-15T10:00:00Z',
    },
    created_at: '2024-01-14T18:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    service_category_id: '2',
    service_category_name: 'Plumbing',
    description: 'Kitchen sink leaking, need pipe replacement',
    images: [],
    preferred_date: '2024-01-12',
    preferred_time_slot: '08:00-10:00',
    status: 'completed',
    technician: {
      id: '2',
      full_name: 'Amit Singh',
      phone: '+919876543211',
      skills: ['Plumbing', 'Bathroom Fitting'],
      rating: 4.9,
      total_jobs: 89,
    },
    quotation: {
      id: '2',
      booking_id: '2',
      inspection_fee: 199,
      labor_cost: 500,
      parts_cost: 350,
      total_cost: 1049,
      description: 'Pipe replacement and sealing',
      status: 'approved',
      created_at: '2024-01-11T14:00:00Z',
    },
    created_at: '2024-01-10T20:00:00Z',
    updated_at: '2024-01-12T11:00:00Z',
  },
  {
    id: '3',
    service_category_id: '3',
    service_category_name: 'Electrical Repairs',
    description: 'Living room switch not working, sparking',
    images: [],
    preferred_date: '2024-01-18',
    preferred_time_slot: '14:00-16:00',
    status: 'requested',
    created_at: '2024-01-13T12:00:00Z',
    updated_at: '2024-01-13T12:00:00Z',
  },
];

const serviceCategories = [
  { id: '1', name: 'Plumbing', description: 'Leaks, pipe repairs, faucet installation', icon: Droplets, color: 'bg-blue-100 text-blue-600' },
  { id: '2', name: 'Electrical Repairs', description: 'Wiring, switches, outlets, lighting', icon: Zap, color: 'bg-yellow-100 text-yellow-600' },
  { id: '3', name: 'AC Repair & Servicing', description: 'AC repair, gas refill, maintenance', icon: Snowflake, color: 'bg-cyan-100 text-cyan-600' },
  { id: '4', name: 'Refrigerator Repair', description: 'Cooling issues, compressor, defrost', icon: Box, color: 'bg-indigo-100 text-indigo-600' },
  { id: '5', name: 'Washing Machine Repair', description: 'Drum, motor, drainage issues', icon: Wrench, color: 'bg-purple-100 text-purple-600' },
  { id: '6', name: 'Carpentry', description: 'Furniture repair, door/window fixing', icon: Hammer, color: 'bg-amber-100 text-amber-600' },
];

const statusConfig: Record<ServiceBookingStatus, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  requested: { label: 'Requested', color: 'bg-surface-100 text-surface-700', icon: Clock },
  under_review: { label: 'Under Review', color: 'bg-blue-100 text-blue-700', icon: AlertCircle },
  professional_assigned: { label: 'Professional Assigned', color: 'bg-primary-100 text-primary-700', icon: User },
  accepted: { label: 'Accepted', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  appointment_confirmed: { label: 'Appointment Confirmed', color: 'bg-purple-100 text-purple-700', icon: Calendar },
  technician_arrived: { label: 'Technician Arrived', color: 'bg-blue-100 text-blue-700', icon: MapPin },
  inspection_completed: { label: 'Inspection Completed', color: 'bg-amber-100 text-amber-700', icon: ClipboardCheck },
  quotation_submitted: { label: 'Quotation Submitted', color: 'bg-primary-100 text-primary-700', icon: DollarSign },
  awaiting_approval: { label: 'Awaiting Approval', color: 'bg-purple-100 text-purple-700', icon: Eye },
  work_in_progress: { label: 'Work In Progress', color: 'bg-blue-100 text-blue-700', icon: Wrench },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
};

export default function ServicesPage() {
  const [bookings] = useState<ServiceBooking[]>(mockBookings);

  return (
    <div className="min-h-screen bg-surface-50 py-8">
      <div className="container-main max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-surface-900">Home Services</h1>
            <p className="text-surface-600 mt-1">Book verified professionals for repairs & maintenance</p>
          </div>
          <Link href="/services/book" className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Book Service</span>
          </Link>
        </div>

        <section className="mb-12" aria-labelledby="categories-heading">
          <h2 id="categories-heading" className="text-lg font-semibold text-surface-900 mb-4">Service Categories</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {serviceCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.id}
                  href={`/services/book?category=${category.id}`}
                  className="card p-4 flex flex-col space-y-2 hover:shadow-card-hover transition-shadow"
                >
                  <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', category.color)}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-medium text-surface-900">{category.name}</h3>
                  <p className="text-sm text-surface-600">{category.description}</p>
                </Link>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="bookings-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="bookings-heading" className="text-lg font-semibold text-surface-900">Your Bookings</h2>
          </div>

          {bookings.length === 0 ? (
            <div className="card p-8 text-center">
              <Wrench className="mx-auto h-12 w-12 text-surface-300" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-medium text-surface-900">No service bookings yet</h3>
              <p className="mt-2 text-sm text-surface-600">Book a service to see it here.</p>
              <Link href="/services/book" className="mt-4 btn-primary inline-flex">
                Book a Service
              </Link>
            </div>
          ) : (
            <div className="space-y-4" role="list" aria-label="Service bookings">
              {bookings.map((booking) => {
                const config = statusConfig[booking.status];
                const Icon = config.icon;

                return (
                  <article key={booking.id} className="card p-4" role="listitem">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-3 sm:space-y-0">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start space-x-3">
                          <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg shrink-0', config.color)}>
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center space-x-2 flex-wrap">
                              <h3 className="font-medium text-surface-900 truncate">{booking.service_category_name}</h3>
                              <span className={cn('inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium', config.color)}>
                                <Icon className="h-3 w-3" aria-hidden="true" />
                                <span>{config.label}</span>
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-surface-600 truncate">{booking.description}</p>
                            <div className="mt-2 flex flex-wrap items-center space-x-4 text-xs text-surface-500">
                              <span>Preferred: {formatDate(booking.preferred_date)} • {booking.preferred_time_slot}</span>
                              <span>Booked: {formatDate(booking.created_at)}</span>
                            </div>
                          </div>
                        </div>

                        {booking.technician && (
                          <div className="mt-4 p-3 rounded-lg bg-primary-50 border border-primary-100">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-600 font-medium">
                                  {booking.technician.full_name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-medium text-primary-900">{booking.technician.full_name}</p>
                                  <p className="text-sm text-primary-700">
                                    {booking.technician.skills.join(', ')} • {booking.technician.rating}★ ({booking.technician.total_jobs} jobs)
                                  </p>
                                </div>
                              </div>
                              {booking.quotation && booking.quotation.status === 'pending' && (
                                <Link
                                  href={`/services/${booking.id}`}
                                  className="btn-primary text-sm"
                                >
                                  Review Quotation
                                </Link>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        <Link
                          href={`/services/${booking.id}`}
                          className="btn-ghost p-2"
                          aria-label="View details"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
import { User, Calendar, MapPin, ClipboardCheck, DollarSign, XCircle, ExternalLink } from 'lucide-react';