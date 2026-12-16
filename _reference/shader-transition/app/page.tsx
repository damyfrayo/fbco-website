import { TransitionLink } from '../components/PageTransition'

export default function Home() {
  return (
    <main style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '1.5rem',
      background: '#0e0e12',
      color: '#f5f5f0',
    }}>
      <h1 style={{ fontSize: '3.5rem', margin: 0 }}>Home</h1>
      <TransitionLink href="/about" style={{
        color: '#f5f5f0', border: '1px solid #99f6e455', padding: '0.75rem 2rem',
        borderRadius: 999, textDecoration: 'none', cursor: 'pointer',
      }}>
        Go to About →
      </TransitionLink>
    </main>
  )
}
