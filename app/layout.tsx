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
              <span className="brand-mark" aria-hidden="true">◈</span>
              <span>Quadra Stats</span>
            </Link>
            <span className="nav-pill">
              <span className="nav-dot" aria-hidden="true" />
              NBA · ESPN
            </span>
          </nav>
        </header>
        <main className="page-main">{children}</main>
      </body>
    </html>
  );
}
