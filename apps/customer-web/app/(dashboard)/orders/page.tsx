'use client';

import { useEffect, useState } from 'react';
import { Package, Truck, Clock, CheckCircle, XCircle, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';

const mockOrders: Order[] = [
  {
    id: '1',
    order_number: 'SH-2024-001234',
    status: 'dispatched',
    items: [
      { id: '1', product_id: '1', product_name: 'Potatoes', quantity: 2, unit: 'kg', unit_price: 30, total_price: 60 },
      { id: '2', product_id: '2', product_name: 'Onions', quantity: 1, unit: 'kg', unit_price: 40, total_price: 40 },
      { id: '3', product_id: '3', product_name: 'Tomatoes', quantity: 500, unit: 'gm', unit_price: 80, total_price: 40 },
    ],
    total_amount: 2847,
    delivery_address: { id: '1', society_name: 'Sunrise Apartments', tower: 'A', flat_number: '101', is_default: true },
    delivery_slot: { id: '1', start_time: '08:00', end_time: '10:00', date: '2024-01-15', is_available: true },
    payment_status: 'successful',
    created_at: '2024-01-14T10:30:00Z',
    updated_at: '2024-01-15T08:15:00Z',
  },
  {
    id: '2',
    order_number: 'SH-2024-001230',
    status: 'delivered',
    items: [
      { id: '4', product_id: '4', product_name: 'Basmati Rice', quantity: 5, unit: 'kg', unit_price: 120, total_price: 600 },
      { id: '5', product_id: '5', product_name: 'Cooking Oil', quantity: 1, unit: 'litre', unit_price: 180, total_price: 180 },
    ],
    total_amount: 1523,
    delivery_address: { id: '1', society_name: 'Sunrise Apartments', tower: 'A', flat_number: '101', is_default: true },
    delivery_slot: { id: '2', start_time: '10:00', end_time: '12:00', date: '2024-01-10', is_available: true },
    payment_status: 'successful',
    created_at: '2024-01-09T20:00:00Z',
    updated_at: '2024-01-10T11:30:00Z',
  },
  {
    id: '3',
    order_number: 'SH-2024-001225',
    status: 'cancelled',
    items: [
      { id: '6', product_id: '6', product_name: 'Detergent', quantity: 1, unit: 'pack', unit_price: 250, total_price: 250 },
    ],
    total_amount: 980,
    delivery_address: { id: '1', society_name: 'Sunrise Apartments', tower: 'A', flat_number: '101', is_default: true },
    delivery_slot: { id: '3', start_time: '08:00', end_time: '10:00', date: '2024-01-05', is_available: true },
    payment_status: 'refunded',
    created_at: '2024-01-04T21:00:00Z',
    updated_at: '2024-01-05T09:00:00Z',
  },
];

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  pending: { label: 'Pending', color: 'bg-surface-100 text-surface-700', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-primary-100 text-primary-700', icon: Clock },
  procuring: { label: 'Procuring', color: 'bg-blue-100 text-blue-700', icon: Truck },
  packed: { label: 'Packed', color: 'bg-amber-100 text-amber-700', icon: Package },
  dispatched: { label: 'Out for Delivery', color: 'bg-blue-100 text-blue-700', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
};

const statusOrder: OrderStatus[] = ['pending', 'confirmed', 'procuring', 'packed', 'dispatched', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const [orders] = useState<Order[]>(mockOrders);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const getStatusProgress = (status: OrderStatus) => {
    const currentIndex = statusOrder.indexOf(status);
    if (status === 'cancelled') return { current: -1, total: statusOrder.length - 1 };
    return { current: currentIndex, total: statusOrder.length - 2 };
  };

  return (
    <div className="min-h-screen bg-surface-50 py-8">
      <div className="container-main max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-surface-900">My Orders</h1>
          <p className="text-surface-600 mt-1">Track and manage your grocery orders</p>
        </div>

        {orders.length === 0 ? (
          <div className="card p-12 text-center">
            <Package className="mx-auto h-16 w-16 text-surface-300" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-medium text-surface-900">No orders yet</h3>
            <p className="mt-2 text-sm text-surface-600">Your order history will appear here once you place an order.</p>
            <Link href="/" className="mt-6 btn-primary inline-flex">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4" role="list" aria-label="Order history">
            {orders.map((order) => {
              const config = statusConfig[order.status];
              const Icon = config.icon;
              const progress = getStatusProgress(order.status);
              const isExpanded = expandedOrder === order.id;

              return (
                <article key={order.id} className="card overflow-hidden" role="listitem">
                  <button
                    onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                    className="w-full p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0"
                    aria-expanded={isExpanded}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', config.color)}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 flex-wrap">
                          <p className="font-medium text-surface-900">Order {order.order_number}</p>
                          <span className={cn('inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs font-medium', config.color)}>
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            <span>{config.label}</span>
                          </span>
                        </div>
                        <p className="text-sm text-surface-500 mt-1">
                          {formatDate(order.created_at)} • {order.items.length} items
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <span className="font-semibold text-surface-900">{formatCurrency(order.total_amount)}</span>
                      <div className="flex items-center space-x-1 text-surface-400">
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-5 w-5" aria-hidden="true" />
                        )}
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-surface-200 p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                      <div className="space-y-3">
                        <h4 className="font-medium text-surface-900">Order Items</h4>
                        <div className="divide-y divide-surface-200">
                          {order.items.map((item) => (
                            <div key={item.id} className="py-3 flex justify-between">
                              <div>
                                <p className="font-medium text-surface-900">{item.product_name}</p>
                                <p className="text-sm text-surface-500">
                                  Qty: {item.quantity} {item.unit} × {formatCurrency(item.unit_price)}
                                </p>
                              </div>
                              <span className="font-medium text-surface-900">{formatCurrency(item.total_price)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-between pt-2 border-t border-surface-200">
                          <span className="font-medium text-surface-900">Total</span>
                          <span className="font-bold text-surface-900">{formatCurrency(order.total_amount)}</span>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-surface-200">
                        <h4 className="font-medium text-surface-900 mb-3">Delivery Tracking</h4>
                        <div className="space-y-3">
                          {statusOrder.filter(s => s !== 'cancelled').map((status, index) => {
                            const isCompleted = progress.current >= index;
                            const isCurrent = progress.current === index && order.status !== 'delivered' && order.status !== 'cancelled';
                            const statusConfigItem = statusConfig[status];
                            const StatusIcon = statusConfigItem.icon;
                            
                            return (
                              <div key={status} className="flex items-start space-x-3">
                                <div className="flex flex-col items-center">
                                  <div className={cn(
                                    'flex h-8 w-8 items-center justify-center rounded-full',
                                    isCompleted ? statusConfigItem.color : 'bg-surface-100 text-surface-400',
                                    isCurrent && 'ring-2 ring-offset-2 ring-primary-500'
                                  )}>
                                    <StatusIcon className={cn('h-4 w-4', isCompleted ? '' : 'text-surface-400')} aria-hidden="true" />
                                  </div>
                                  {index < statusOrder.length - 2 && (
                                    <div className={cn('h-8 w-0.5 mt-1', isCompleted ? statusConfigItem.color.replace('bg-', 'bg-').replace('text-', 'bg-') : 'bg-surface-200')} />
                                  )}
                                </div>
                                <div className="flex-1 pt-1">
                                  <p className={cn('text-sm', isCurrent ? 'font-medium text-surface-900' : 'text-surface-600')}>
                                    {statusConfigItem.label}
                                  </p>
                                  {status === 'dispatched' && order.delivery_slot && (
                                    <p className="text-xs text-surface-500">
                                      {formatDate(order.delivery_slot.date)} • {order.delivery_slot.start_time} - {order.delivery_slot.end_time}
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-surface-200 flex flex-wrap gap-3">
                        <Link
                          href={`/orders/${order.id}`}
                          className="btn-outline flex-1 sm:flex-none"
                        >
                          View Details
                        </Link>
                        {order.status === 'delivered' && (
                          <button className="btn-ghost flex-1 sm:flex-none flex items-center justify-center space-x-1">
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            <span>Reorder</span>
                          </button>
                        )}
                        {['pending', 'confirmed'].includes(order.status) && (
                          <button className="btn-destructive flex-1 sm:flex-none">
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  )}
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