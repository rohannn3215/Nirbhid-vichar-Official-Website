import { Header } from '../components/Header';
import { BreakingTicker } from '../components/BreakingTicker';
import { Footer } from '../components/Footer';
import { SocialOverlay } from '../components/SocialOverlay';
import { AdSlot } from '../components/AdSlot';
import { NotificationOptIn } from '../components/NotificationOptIn';

interface PublicLayoutProps {
  children: React.ReactNode;
  activeSlug?: string;
}

export function PublicLayout({ children, activeSlug }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black flex flex-col transition-colors">
      <Header currentSlug={activeSlug} />
      <BreakingTicker />
      {/* Top banner advertisement */}
      <div className="max-w-7xl mx-auto w-full px-4">
        <AdSlot format="leaderboard" label="जाहिरात" />
      </div>
      <main className="flex-1">{children}</main>
      {/* Bottom banner advertisement */}
      <div className="max-w-7xl mx-auto w-full px-4">
        <AdSlot format="leaderboard" label="जाहिरात" />
      </div>
      <Footer />
      <SocialOverlay />
      <NotificationOptIn />
    </div>
  );
}
