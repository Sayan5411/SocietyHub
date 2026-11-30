'use client';

import { useState } from 'react';
import { ArrowRight, Sparkles, Truck, Clock, Shield } from 'lucide-react';
import Link from 'next/link';

export function HeroSection() {
  const [groceryList, setGroceryList] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (groceryList.trim()) {
      // Navigate to order preview page
      window.location.href = `/order-preview?list=${encodeURIComponent(groceryList)}`;
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="hero-heading">
      <div className="text-center space-y-4">
        <h1 id="hero-heading" className="text-3xl font-bold tracking-tight text-surface-900 sm:text-4xl">
          What would you like us to{' '}
          <span className="text-primary-600">arrange for tomorrow?</span>
        </h1>
        <p className="text-lg text-surface-600 max-w-2xl mx-auto">
          Write your grocery list in plain language. We&apos;ll parse it, match products,
          show you prices, and deliver to your doorstep.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4" noValidate>
        <div className="space-y-2">
          <label htmlFor="grocery-list" className="label">
            Your grocery list
          </label>
          <textarea
            id="grocery-list"
            value={groceryList}
            onChange={(e) => setGroceryList(e.target.value)}
            placeholder="e.g., 2 kg potatoes, 1 kg onions, 500 gm tomatoes, 5 kg rice, 1 litre cooking oil and one Surf Excel packet"
            rows={3}
            className="input resize-none min-h-[100px]"
            aria-describedby="grocery-list-hint"
          />
          <p id="grocery-list-hint" className="text-sm text-surface-500">
            Use natural language. Specify quantities and preferred brands if any.
          </p>
        </div>

        <button type="submit" className="btn-primary w-full py-3 text-lg" disabled={!groceryList.trim()}>
          <span className="flex items-center justify-center space-x-2">
            <span>Prepare My Order</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </span>
        </button>

        <p className="text-center text-sm text-surface-500">
          No automatic charges. You review and confirm before we proceed.
        </p>
      </form>

      <div className="grid gap-4 md:grid-cols-3" role="list" aria-label="Key benefits">
        <article className="card p-6 text-center" role="listitem">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-surface-900">Natural Language</h3>
          <p className="mt-2 text-sm text-surface-600">
            Write like you speak. No browsing catalogues required.
          </p>
        </article>

        <article className="card p-6 text-center" role="listitem">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <Truck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-surface-900">Consolidated Delivery</h3>
          <p className="mt-2 text-sm text-surface-600">
            Your society&apos;s orders combined for efficient, low-cost delivery.
          </p>
        </article>

        <article className="card p-6 text-center" role="listitem">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <Shield className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-surface-900">Verified Quality</h3>
          <p className="mt-2 text-sm text-surface-600">
            Fresh produce & genuine products. Quality checked before dispatch.
          </p>
        </article>
      </div>
    </section>
  );
}