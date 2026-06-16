import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AppProviders } from '@/components/app-providers'
import './globals.css'

const geist = Geist({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: 'Elecon Gear - Product Information Portal',
  description: 'Scan QR code to access product installation details, user manuals, and QA/QC reports.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/fev.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/fev.png',
        media: '(prefers-color-scheme: dark)',
      },
      
    ],
    apple: '/fev.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.className} antialiased bg-background`}>
        <AppProviders>
          {children}
        </AppProviders>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
