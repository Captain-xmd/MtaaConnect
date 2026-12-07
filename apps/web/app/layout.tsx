import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MtaaConnect | Your Marketplace, Your Business',
  description: 'Discover local businesses, shop and manage your business.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
