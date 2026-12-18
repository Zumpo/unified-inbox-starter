import type { Metadata } from 'next';
import { Geist, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Zumpo Unified Inbox -- Multi-Channel Shared Inbox Starter',
  description:
    'Open-source Next.js 15 shared inbox for Instagram, WhatsApp, Telegram, Messenger, Google Business, X, and LinkedIn powered by @zumpo/sdk.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${geistSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-blue-500/25 selection:text-blue-200">
        {children}
      </body>
    </html>
  );
}
