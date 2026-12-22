import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Quadra Stats',
  description: 'Histórico de desempenho de jogadores da NBA',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="site-header">
          <nav className="site-nav">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="8" width="3" height="6" rx="1" fill="currentColor" />
                  <rect x="6.5" y="4" width="3" height="10" rx="1" fill="currentColor" />
                  <rect x="11" y="2" width="3" height="12" rx="1" fill="currentColor" />
                </svg>
              </span>
              <span className="brand-text">
                QUADRA <span className="brand-accent">STATS</span>
              </span>
            </Link>
            <div className="primary-nav" aria-label="Navegação principal">
              <Link href="/">Partidas</Link>
              <Link href="/jogadores">Jogadores</Link>
              <Link href="/futebol">Futebol</Link>
              <Link href="/times">Times</Link>
            </div>
            <span className="nav-pill" aria-label="NBA e futebol · Dados ao vivo">
              <span className="nav-dot" aria-hidden="true" />
              NBA · Futebol
            </span>
          </nav>
        </header>
        <main className="page-main">{children}</main>
      </body>
    </html>
  );
}
