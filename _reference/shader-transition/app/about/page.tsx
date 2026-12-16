import { TransitionLink } from '../../components/PageTransition'

export default function About() {
  return (
    <main style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '1.5rem',
      background: '#f5f2ea', color: '#141414',
    }}>
      <h1 style={{ fontSize: '3.5rem', margin: 0 }}>About</h1>
      <TransitionLink href="/" style={{
        color: '#141414', border: '1px solid #14141444', padding: '0.75rem 2rem',
        borderRadius: 999, textDecoration: 'none', cursor: 'pointer',
      }}>
        ← Back Home
      </TransitionLink>
    </main>
  )
}
