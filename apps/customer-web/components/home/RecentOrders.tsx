'use client';

import Link from 'next/link';
import { Package, Clock, CheckCircle, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

const mockOrders = [
  {
    id: '1',
    orderNumber: 'SH-2024-001230',
    date: '2024-01-10',
    status: 'delivered',
    total: 2847,
    itemsCount: 15,
  },
  {
    id: '2',
    orderNumber: 'SH-2024-001225',
    date: '2024-01-05',
    status: 'delivered',
    total: 1523,
    itemsCount: 8,
  },
  {
    id: '3',
    orderNumber: 'SH-2024-001220',
    date: '2024-01-01',
    status: 'cancelled',
    total: 980,
    itemsCount: 5,
  },
];

const statusConfig = {
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  dispatched: { label: 'Out for Delivery', color: 'bg-blue-100 text-blue-700', icon: Package },
  packed: { label: 'Packed', color: 'bg-amber-100 text-amber-700', icon: Package },
  confirmed: { label: 'Confirmed', color: 'bg-primary-100 text-primary-700', icon: Clock },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
};

export function RecentOrders() {
  return (
    <section aria-labelledby="orders-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-100 text-surface-600">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="orders-heading" className="text-2xl font-bold text-surface-900">
            Recent Orders
          </h2>
        </div>
        <Link href="/orders" className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center space-x-1">
          <span>View All</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {mockOrders.length === 0 ? (
        <div className="card p-8 text-center">
          <Package className="mx-auto h-12 w-12 text-surface-300" aria-hidden="true" />
          <h3 className="mt-4 text-lg font-medium text-surface-900">No orders yet</h3>
          <p className="mt-2 text-sm text-surface-600">Your order history will appear here.</p>
          <Link href="/" className="mt-4 btn-primary inline-flex">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-3" role="list" aria-label="Recent orders">
          {mockOrders.map((order) => {
            const config = statusConfig[order.status as keyof typeof statusConfig];
            const Icon = config.icon;
            return (
              <article key={order.id} className="card p-4" role="listitem">
                <Link href={`/orders/${order.id}`} className="block">
                  <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface-100">
                        <Package className="h-6 w-6 text-surface-600" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-medium text-surface-900">Order {order.orderNumber}</p>
                          <span className={cn('inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium', config.color)}>
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            <span>{config.label}</span>
                          </span>
                        </div>
                        <p className="text-sm text-surface-500">
                          {formatDate(order.date)} • {order.itemsCount} items
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 text-sm">
                      <span className="font-semibold text-surface-900">{formatCurrency(order.total)}</span>
                      <div className="flex items-center space-x-1 text-surface-400">
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                </Link>

                {order.status === 'delivered' && (
                  <div className="mt-3 pt-3 border-t border-surface-100 flex items-center space-x-4">
                    <button className="btn-ghost text-sm flex items-center space-x-1">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Reorder</span>
                    </button>
                    <button className="btn-ghost text-sm flex items-center space-x-1">
                      <span>Rate</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

import { cn } from '@/lib/utils';