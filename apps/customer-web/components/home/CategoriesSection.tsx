'use client';

import Link from 'next/link';
import { Carrot, Apple, Grape, Utensils, Droplets, Sparkles, Baby, Dumbbell } from 'lucide-react';

const categories = [
  { name: 'Vegetables', href: '/category/vegetables', icon: Carrot, color: 'bg-orange-100 text-orange-600', count: '45+ items' },
  { name: 'Fruits', href: '/category/fruits', icon: Apple, color: 'bg-red-100 text-red-600', count: '30+ items' },
  { name: 'Rice & Grains', href: '/category/rice-grains', icon: Grape, color: 'bg-amber-100 text-amber-600', count: '25+ items' },
  { name: 'Cooking Essentials', href: '/category/cooking', icon: Utensils, color: 'bg-green-100 text-green-600', count: '60+ items' },
  { name: 'Dairy & Eggs', href: '/category/dairy', icon: Droplets, color: 'bg-blue-100 text-blue-600', count: '20+ items' },
  { name: 'Household Cleaning', href: '/category/cleaning', icon: Sparkles, color: 'bg-purple-100 text-purple-600', count: '35+ items' },
  { name: 'Personal Care', href: '/category/personal-care', icon: Baby, color: 'bg-pink-100 text-pink-600', count: '40+ items' },
  { name: 'Health & Wellness', href: '/category/health', icon: Dumbbell, color: 'bg-teal-100 text-teal-600', count: '15+ items' },
];

export function CategoriesSection() {
  return (
    <section aria-labelledby="categories-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 id="categories-heading" className="text-2xl font-bold text-surface-900">
          Shop by Category
        </h2>
        <Link
          href="/categories"
          className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center space-x-1"
        >
          <span>View All</span>
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Link
              key={category.name}
              href={category.href}
              className="card p-4 flex flex-col items-center text-center space-y-2 hover:shadow-card-hover transition-shadow group"
            >
              <div className={cn('flex h-14 w-14 items-center justify-center rounded-xl', category.color)}>
                <Icon className="h-7 w-7" aria-hidden="true" />
              </div>
              <span className="text-sm font-medium text-surface-900 group-hover:text-primary-600 transition-colors">
                {category.name}
              </span>
              <span className="text-xs text-surface-500">{category.count}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

import { cn } from '@/lib/utils';