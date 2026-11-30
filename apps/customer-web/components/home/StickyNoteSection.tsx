'use client';

import Link from 'next/link';
import { StickyNote, Plus, Search, Image, Camera, ArrowRight } from 'lucide-react';

export function StickyNoteSection() {
  return (
    <section aria-labelledby="sticky-note-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
            <StickyNote className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="sticky-note-heading" className="text-2xl font-bold text-surface-900">
              Digital Sticky Note
            </h2>
            <p className="text-sm text-surface-600">Request items not in our catalogue</p>
          </div>
        </div>
        <Link
          href="/sticky-notes/new"
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Request</span>
        </Link>
      </div>

      <div className="card p-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <h3 className="font-medium text-surface-900">How it works</h3>
            <ul className="space-y-1.5 text-sm text-surface-600">
              <li className="flex items-center space-x-2">
                <Search className="h-4 w-4 text-surface-400" aria-hidden="true" />
                <span>Write what you need with quantity & brand preference</span>
              </li>
              <li className="flex items-center space-x-2">
                <Image className="h-4 w-4 text-surface-400" aria-hidden="true" />
                <span>Upload a reference photo (optional)</span>
              </li>
              <li className="flex items-center space-x-2">
                <StickyNote className="h-4 w-4 text-surface-400" aria-hidden="true" />
                <span>Our team finds suppliers & sends you a quotation</span>
              </li>
              <li className="flex items-center space-x-2">
                <Camera className="h-4 w-4 text-surface-400" aria-hidden="true" />
                <span>Approve only what you want. Pay after confirmation.</span>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-4 border-l-4 border-amber-200 pl-6 md:border-l-0 md:border-t-4 md:border-amber-200 md:pt-6 md:pl-0">
            <div className="flex items-start space-x-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <span className="text-sm font-bold">1</span>
              </div>
              <div>
                <h4 className="font-medium text-surface-900">Submit Request</h4>
                <p className="text-sm text-surface-600">Describe the product, quantity, preferred brand, and any special instructions.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <span className="text-sm font-bold">2</span>
              </div>
              <div>
                <h4 className="font-medium text-surface-900">Get Quotation</h4>
                <p className="text-sm text-surface-600">Our operations team searches verified suppliers and sends you a detailed quote with prices and delivery date.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <span className="text-sm font-bold">3</span>
              </div>
              <div>
                <h4 className="font-medium text-surface-900">Approve & Receive</h4>
                <p className="text-sm text-surface-600">Approve selected items only. We procure, quality-check, and deliver to your doorstep.</p>
              </div>
            </div>
          </div>
        </div>

        <Link
          href="/sticky-notes/new"
          className="btn-outline w-full md:w-auto flex items-center justify-center space-x-2"
        >
          <span>Create Your First Sticky Note</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}