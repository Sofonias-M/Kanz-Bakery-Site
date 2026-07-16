import { Navigation } from '@/components/navigation';
import { HeroSection } from '@/components/sections/hero-section';
import { AboutSection } from '@/components/sections/about-section';
import { MenuSection } from '@/components/sections/menu-section';
import { OrderSection } from '@/components/sections/order-section';
import { CateringSection } from '@/components/sections/catering-section';
import { FindUsSection } from '@/components/sections/find-us-section';
import { Footer } from '@/components/sections/footer';

export default function Home() {
  return (
    <div className="grain-texture min-h-[100dvh]">
      <Navigation />
      <main>
        <HeroSection />
        <AboutSection />
        <MenuSection />
        <OrderSection />
        <CateringSection />
        <FindUsSection />
      </main>
      <Footer />
    </div>
  );
}
