import type { ReactNode } from 'react'
import { TransitionProvider } from '../components/PageTransition'

export const metadata = { title: 'Shader Transition' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
        <TransitionProvider>{children}</TransitionProvider>
      </body>
    </html>
  )
}
