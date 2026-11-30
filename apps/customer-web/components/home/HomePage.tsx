'use client';

import { Header } from '@/components/layout/Header';
import { HeroSection } from '@/components/home/HeroSection';
import { CategoriesSection } from '@/components/home/CategoriesSection';
import { StickyNoteSection } from '@/components/home/StickyNoteSection';
import { UpcomingDeliveries } from '@/components/home/UpcomingDeliveries';
import { RecentOrders } from '@/components/home/RecentOrders';
import { Footer } from '@/components/layout/Footer';

export function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="container-main py-6 space-y-8">
          <HeroSection />
          <CategoriesSection />
          <StickyNoteSection />
          <UpcomingDeliveries />
          <RecentOrders />
        </div>
      </main>
      <Footer />
    </div>
  );
}