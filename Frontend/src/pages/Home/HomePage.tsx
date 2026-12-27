import bungalowPoster from '../../assets/images/bungalow.jpg'
import { AuthCard } from '../../features/auth/components/AuthCard'
import type { AuthUser } from '../../features/auth/types'
import './HomePage.css'

interface HomePageProps {
  onAuthenticated: (user: AuthUser) => void
}

export function HomePage({ onAuthenticated }: HomePageProps) {
  return (
    <main
      className="home-poster"
      style={{ backgroundImage: `url(${bungalowPoster})` }}
    >
      <div className="home-poster__overlay" aria-hidden="true" />

      <header className="home-poster__topbar">
        <div className="home-poster__badge">
          <span className="home-poster__dot" aria-hidden="true" />
          RentEase Property Portal
        </div>
        <a href="#/admin-login" className="home-poster__admin-link">
          Admin Login
        </a>
      </header>

      <section className="home-poster__center">
        <AuthCard onAuthenticated={onAuthenticated} />
      </section>
    </main>
  )
}
