import { connection } from 'next/server'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/manrope/latin-400.css'
import '@fontsource/manrope/latin-700.css'
import '../styles.css'
import '../commerce.css'
import { content } from '../server/api'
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

export default async function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  await connection()
  const data = await content().catch(() => null)
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <Storefront content={data?.content ?? null}>{children}</Storefront>
      </body>
    </html>
  )
}
