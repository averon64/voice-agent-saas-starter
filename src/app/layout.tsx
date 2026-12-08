import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { APP_NAME } from '@/constants'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: 'AI voice agents for receptionists, car repair shops, restaurants and healthcare.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
