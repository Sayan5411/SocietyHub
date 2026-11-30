'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, StickyNote, Clock, CheckCircle, XCircle, AlertCircle, DollarSign, Eye, ExternalLink } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { StickyNote, StickyNoteStatus } from '@/types';

const mockStickyNotes: StickyNote[] = [
  {
    id: '1',
    title: 'Floor Cleaner',
    description: 'Need a 2-litre branded floor cleaner, preferably below ₹250',
    quantity: '2 litre',
    preferred_brand: 'Lizol',
    instructions: 'Please arrange by tomorrow if possible',
    images: [],
    status: 'quotation_ready',
    quotation: {
      id: '1',
      sticky_note_id: '1',
      items: [
        { id: '1', product_name: 'Lizol Floor Cleaner', brand: 'Lizol', pack_size: '2', unit: 'litre', quantity: 1, unit_price: 245, total_price: 245, is_alternative: false },
        { id: '2', product_name: 'Harpic Floor Cleaner', brand: 'Harpic', pack_size: '2', unit: 'litre', quantity: 1, unit_price: 220, total_price: 220, is_alternative: true, original_item_id: '1' },
      ],
      total_amount: 245,
      estimated_delivery_date: '2024-01-16',
      status: 'pending',
      created_at: '2024-01-14T15:00:00Z',
      updated_at: '2024-01-14T15:00:00Z',
    },
    created_at: '2024-01-14T10:00:00Z',
    updated_at: '2024-01-14T14:30:00Z',
  },
  {
    id: '2',
    title: 'Specialty Coffee',
    description: 'Looking for Blue Tokai coffee beans, 500g pack',
    quantity: '500 gm',
    preferred_brand: 'Blue Tokai',
    instructions: 'Whole beans preferred',
    images: [],
    status: 'supplier_search',
    created_at: '2024-01-13T18:00:00Z',
    updated_at: '2024-01-13T18:00:00Z',
  },
  {
    id: '3',
    title: 'Baby Diapers',
    description: 'Pampers Premium Care, Size M, 84 count',
    quantity: '1 pack',
    preferred_brand: 'Pampers',
    instructions: '',
    images: [],
    status: 'completed',
    quotation: {
      id: '2',
      sticky_note_id: '3',
      items: [
        { id: '3', product_name: 'Pampers Premium Care Diapers', brand: 'Pampers', pack_size: '84', unit: 'count', quantity: 1, unit_price: 1299, total_price: 1299, is_alternative: false },
      ],
      total_amount: 1299,
      estimated_delivery_date: '2024-01-12',
      status: 'approved',
      created_at: '2024-01-11T12:00:00Z',
      updated_at: '2024-01-11T12:00:00Z',
    },
    created_at: '2024-01-10T09:00:00Z',
    updated_at: '2024-01-12T10:00:00Z',
  },
];

const statusConfig: Record<StickyNoteStatus, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  submitted: { label: 'Submitted', color: 'bg-surface-100 text-surface-700', icon: StickyNote },
  under_review: { label: 'Under Review', color: 'bg-blue-100 text-blue-700', icon: Clock },
  supplier_search: { label: 'Supplier Search', color: 'bg-amber-100 text-amber-700', icon: AlertCircle },
  quotation_ready: { label: 'Quotation Ready', color: 'bg-primary-100 text-primary-700', icon: DollarSign },
  awaiting_customer_approval: { label: 'Awaiting Approval', color: 'bg-purple-100 text-purple-700', icon: Eye },
  confirmed: { label: 'Confirmed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  procured: { label: 'Procured', color: 'bg-blue-100 text-blue-700', icon: Package },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-blue-100 text-blue-700', icon: Truck },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  unavailable: { label: 'Unavailable', color: 'bg-red-100 text-red-700', icon: XCircle },
  cancelled: { label: 'Cancelled', color: 'bg-surface-100 text-surface-700', icon: XCircle },
};

export default function StickyNotesPage() {
  const [stickyNotes] = useState<StickyNote[]>(mockStickyNotes);

  return (
    <div className="min-h-screen bg-surface-50 py-8">
      <div className="container-main max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-surface-900">Sticky Notes</h1>
            <p className="text-surface-600 mt-1">Custom product requests and quotations</p>
          </div>
          <Link href="/sticky-notes/new" className="btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Request</span>
          </Link>
        </div>

        {stickyNotes.length === 0 ? (
          <div className="card p-12 text-center">
            <StickyNote className="mx-auto h-16 w-16 text-surface-300" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-medium text-surface-900">No Sticky Notes yet</h3>
            <p className="mt-2 text-sm text-surface-600 max-w-md mx-auto">
              Request products not in our catalogue. Our team will find suppliers and send you quotations.
            </p>
            <Link href="/sticky-notes/new" className="mt-6 btn-primary inline-flex">
              Create Your First Request
            </Link>
          </div>
        ) : (
          <div className="space-y-4" role="list" aria-label="Sticky notes">
            {stickyNotes.map((note) => {
              const config = statusConfig[note.status];
              const Icon = config.icon;

              return (
                <article key={note.id} className="card p-4" role="listitem">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-3 sm:space-y-0">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start space-x-3">
                        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg shrink-0', config.color)}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center space-x-2 flex-wrap">
                            <h3 className="font-medium text-surface-900 truncate">{note.title}</h3>
                            <span className={cn('inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium', config.color)}>
                              <Icon className="h-3 w-3" aria-hidden="true" />
                              <span>{config.label}</span>
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-surface-600 truncate">{note.description}</p>
                          <div className="mt-2 flex flex-wrap items-center space-x-4 text-xs text-surface-500">
                            <span>Qty: {note.quantity}</span>
                            {note.preferred_brand && <span>Brand: {note.preferred_brand}</span>}
                            <span>{formatDate(note.created_at)}</span>
                          </div>
                        </div>
                      </div>

                      {note.quotation && note.status === 'quotation_ready' && (
                        <div className="mt-4 p-4 rounded-lg bg-primary-50 border border-primary-100">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-primary-900">Quotation Ready</p>
                              <p className="text-sm text-primary-700">
                                {note.quotation.items.length} item(s) • Total: {formatCurrency(note.quotation.total_amount)}
                                • Delivery by: {formatDate(note.quotation.estimated_delivery_date)}
                              </p>
                            </div>
                            <Link
                              href={`/sticky-notes/${note.id}`}
                              className="btn-primary text-sm"
                            >
                              Review & Approve
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <Link
                        href={`/sticky-notes/${note.id}`}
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
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
import { Package, Truck } from 'lucide-react';