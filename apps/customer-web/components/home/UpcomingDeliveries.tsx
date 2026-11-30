'use client';

import Link from 'next/link';
import { Truck, Clock, MapPin, CheckCircle, Package } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const mockDeliveries = [
  {
    id: '1',
    orderNumber: 'SH-2024-001234',
    status: 'dispatched',
    deliverySlot: { date: '2024-01-15', startTime: '08:00', endTime: '10:00' },
    itemsCount: 12,
    address: 'Sunrise Apartments, Tower A, Flat 101',
  },
  {
    id: '2',
    orderNumber: 'SH-2024-001235',
    status: 'packed',
    deliverySlot: { date: '2024-01-16', startTime: '10:00', endTime: '12:00' },
    itemsCount: 8,
    address: 'Sunrise Apartments, Tower A, Flat 101',
  },
];

const statusConfig = {
  dispatched: { label: 'Out for Delivery', color: 'bg-blue-100 text-blue-700', icon: Truck },
  packed: { label: 'Packed & Ready', color: 'bg-amber-100 text-amber-700', icon: Package },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700', icon: CheckCircle },
};

export function UpcomingDeliveries() {
  return (
    <section aria-labelledby="deliveries-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="deliveries-heading" className="text-2xl font-bold text-surface-900">
            Upcoming Deliveries
          </h2>
        </div>
        <Link href="/orders" className="text-sm font-medium text-primary-600 hover:text-primary-700">
          View All Orders
        </Link>
      </div>

      {mockDeliveries.length === 0 ? (
        <div className="card p-8 text-center">
          <Truck className="mx-auto h-12 w-12 text-surface-300" aria-hidden="true" />
          <h3 className="mt-4 text-lg font-medium text-surface-900">No upcoming deliveries</h3>
          <p className="mt-2 text-sm text-surface-600">Your next delivery will appear here once confirmed.</p>
          <Link href="/" className="mt-4 btn-primary inline-flex">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3" role="list" aria-label="Upcoming deliveries">
          {mockDeliveries.map((delivery) => {
            const config = statusConfig[delivery.status as keyof typeof statusConfig];
            const Icon = config.icon;
            return (
              <article key={delivery.id} className="card p-4" role="listitem">
                <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', config.color)}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">Order {delivery.orderNumber}</p>
                      <p className="text-sm text-surface-500">{delivery.itemsCount} items • {delivery.address}</p>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-x-4">
                    <div className="flex items-center space-x-2 text-sm text-surface-600">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {formatDateTime(`${delivery.deliverySlot.date}T${delivery.deliverySlot.startTime}`)} -{' '}
                        {delivery.deliverySlot.endTime}
                      </span>
                    </div>
                    <span className={cn('inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium', config.color)}>
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      <span>{config.label}</span>
                    </span>
                    <Link
                      href={`/orders/${delivery.id}`}
                      className="btn-outline text-sm"
                    >
                      Track
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

import { cn } from '@/lib/utils';