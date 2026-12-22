import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import './globals.css';
import { SiteNavigation } from './site-navigation';

export const metadata: Metadata = {
  title: 'Pulso Esportivo',
  description: 'Estatísticas e desempenho de jogadores e times',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="site-header">
          <nav className="site-nav">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 20 20" fill="none">
                  <path d="M2.5 10h3l2-5 3.2 10 2.1-5h4.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="brand-text">PULSO <span className="brand-accent">ESPORTIVO</span></span>
            </Link>
            <SiteNavigation />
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
