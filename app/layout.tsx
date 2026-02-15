import '@livekit/components-styles';
import '@livekit/components-styles/prefabs';
import '../styles/globals.css';
import type { Metadata, Viewport } from 'next';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: {
    default: 'dbee Meet | Voice-Powered Meetings',
    template: '%s',
  },
  description:
    'dbee Meet is a voice-powered video conferencing platform by dbee.live. Experience seamless, AI-enhanced meetings with crystal-clear audio and video.',
  twitter: {
    creator: '@dbeelive',
    site: '@dbeelive',
    card: 'summary_large_image',
  },
  openGraph: {
    url: 'https://meet.dbee.live',
    images: [
      {
        url: 'https://meet.dbee.live/images/dbee-meet-open-graph.png',
        width: 2000,
        height: 1000,
        type: 'image/png',
      },
    ],
    siteName: 'dbee Meet',
  },
  icons: {
    icon: {
      rel: 'icon',
      url: '/favicon.ico',
    },
    apple: [
      {
        rel: 'apple-touch-icon',
        url: '/images/livekit-apple-touch.png',
        sizes: '180x180',
      },
      { rel: 'mask-icon', url: '/images/livekit-safari-pinned-tab.svg', color: '#EAB308' },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body data-lk-theme="default">
        <Toaster />
        {children}
      </body>
    </html>
  );
}
