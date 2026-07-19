import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { QueryProvider } from '@/components/providers/QueryProvider'
import { Toaster } from '@/components/ui/toaster'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://elvaris.com'),
  title: {
    default: 'Elvaris | Elite Proprietary Trading Firm',
    template: '%s | Elvaris',
  },
  description:
    'Join Elvaris — the premier proprietary trading firm. Get funded up to $200,000, keep up to 80% of profits, and trade with institutional-grade conditions.',
  keywords: [
    'prop firm', 'proprietary trading', 'funded trader', 'forex funding', 'trading challenge',
    'FTMO alternative', 'funded accounts', 'trading firm', 'Elvaris',
  ],
  authors: [{ name: 'Elvaris' }],
  creator: 'Elvaris',
  publisher: 'Elvaris',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://elvaris.com',
    siteName: 'Elvaris',
    title: 'Elvaris | Elite Proprietary Trading Firm',
    description:
      'Get funded up to $200,000 and trade forex, commodities & crypto. Instant payouts, up to 80% profit split, institutional conditions.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Elvaris Prop Trading Firm',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Elvaris | Elite Proprietary Trading Firm',
    description:
      'Get funded up to $200,000 and trade with institutional conditions. Join thousands of profitable traders.',
    images: ['/og-image.jpg'],
    creator: '@ElvarisTrading',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Elvaris',
              url: 'https://elvaris.com',
              logo: 'https://elvaris.com/logo.png',
              sameAs: [
                'https://twitter.com/ElvarisTrading',
                'https://instagram.com/ElvarisTrading',
              ],
              description: 'Elite proprietary trading firm offering funded accounts up to $200,000.',
            }),
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <QueryProvider>
          {children}
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  )
}
