import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-700.css'
import '../styles.css'
import Storefront from '../Storefront'

export const viewport: Viewport = {
  themeColor: '#f8f5ee',
  width: 'device-width',
  initialScale: 1,
}
export const metadata: Metadata = {
  icons: { icon: '/favicon.svg' },
  robots: { index: false, follow: true },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <Storefront>{children}</Storefront>
      </body>
    </html>
  )
}
