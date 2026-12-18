'use client';

import type { ChannelPlatform } from '@/lib/types';

export interface ChannelMeta {
  id: ChannelPlatform;
  label: string;
  shortLabel: string;
  dotColor: string;
  pillClasses: string;
  iconBg: string;
}

export const CHANNELS: readonly ChannelMeta[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    shortLabel: 'IG',
    dotColor: '#E1306C',
    pillClasses: 'bg-rose-500/12 text-rose-400 ring-1 ring-inset ring-rose-500/25',
    iconBg: 'bg-rose-500 text-white',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    shortLabel: 'WA',
    dotColor: '#25D366',
    pillClasses: 'bg-emerald-500/12 text-emerald-400 ring-1 ring-inset ring-emerald-500/25',
    iconBg: 'bg-emerald-500 text-white',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    shortLabel: 'TG',
    dotColor: '#229ED9',
    pillClasses: 'bg-sky-500/12 text-sky-400 ring-1 ring-inset ring-sky-500/25',
    iconBg: 'bg-sky-500 text-white',
  },
  {
    id: 'facebook',
    label: 'Messenger',
    shortLabel: 'FB',
    dotColor: '#0084FF',
    pillClasses: 'bg-indigo-500/12 text-indigo-400 ring-1 ring-inset ring-indigo-500/25',
    iconBg: 'bg-indigo-500 text-white',
  },
  {
    id: 'google_business',
    label: 'Google Reviews',
    shortLabel: 'GBP',
    dotColor: '#F59E0B',
    pillClasses: 'bg-amber-500/12 text-amber-400 ring-1 ring-inset ring-amber-500/25',
    iconBg: 'bg-amber-500 text-white',
  },
  {
    id: 'twitter',
    label: 'X DMs',
    shortLabel: 'X',
    dotColor: '#A1A1AA',
    pillClasses: 'bg-zinc-500/15 text-zinc-300 ring-1 ring-inset ring-zinc-500/30',
    iconBg: 'bg-zinc-800 text-zinc-100 ring-1 ring-white/20',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    shortLabel: 'IN',
    dotColor: '#0A66C2',
    pillClasses: 'bg-blue-500/12 text-blue-400 ring-1 ring-inset ring-blue-500/25',
    iconBg: 'bg-blue-600 text-white',
  },
];

export const CHANNEL_BY_ID: Readonly<Record<ChannelPlatform, ChannelMeta>> = CHANNELS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ChannelPlatform, ChannelMeta>,
);

export function ChannelGlyph({
  platform,
  size = 13,
  className = '',
}: {
  platform: ChannelPlatform;
  size?: number;
  className?: string;
}) {
  switch (platform) {
    case 'instagram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="17.5" cy="6.5" r="1.25" fill="currentColor" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3a9 9 0 0 0-7.79 13.5L3 21l4.65-1.18A9 9 0 1 0 12 3Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 9.2c.25-.55.58-.56.86-.56.25 0 .48.02.69.48.24.53.78 1.85.84 1.98.07.14.11.3.02.48-.09.18-.14.29-.27.44-.14.16-.28.34-.4.46-.14.13-.28.28-.12.55.16.27.71 1.17 1.53 1.9 1.05.93 1.94 1.22 2.21 1.35.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.58.74 1.85.88.27.14.45.2.52.32.07.11.07.66-.16 1.29-.23.63-1.33 1.23-1.83 1.29-.47.06-1.06.09-1.72-.11-1.99-.61-3.32-1.88-4.53-3.43-.82-1.05-1.56-2.46-1.7-3.44-.14-.97.37-1.64.75-2.02Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'telegram':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M21 4.5 3.6 11.4c-.9.36-.88 1.64.04 1.97l4.46 1.58 1.72 5.05c.26.76 1.24.94 1.75.32l2.48-2.98 4.4 3.23c.68.5 1.65.13 1.83-.7L22 5.75c.14-.72-.57-1.52-1-1.25Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M8.1 14.95 18.2 7.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3C6.8 3 2.8 6.8 2.8 11.7c0 2.7 1.25 5.15 3.25 6.75V21l2.7-1.48c1.02.28 2.1.43 3.25.43 5.2 0 9.2-3.8 9.2-8.25C21.2 6.8 17.2 3 12 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="m7.7 13.7 2.8-3.3 2.5 1.8 3.2-2.6-2.8 3.4-2.5-1.8-3.2 2.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'google_business':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.5 14.7 9l6 .87-4.35 4.24 1.03 5.99L12 17.27 6.62 20.1l1.03-5.99L3.3 9.87 9.3 9 12 3.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'twitter':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 4.5h3.7l4.2 5.8 5-5.8h2.1l-6.1 7.1 6.6 8.9h-3.7l-4.6-6.2-5.3 6.2H4.3l6.5-7.6L4.5 4.5Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'linkedin':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" stroke="currentColor" strokeWidth="2" />
          <path d="M8 10.5v6M8 7.5v.01M12 16.5v-3.5a2 2 0 1 1 4 0v3.5M12 10.5v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}
