import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = { title: 'Quadra Stats', description: 'Histórico de desempenho de jogadores da NBA' };

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="pt-BR"><body><header><nav>
    <Link href="/" className="brand"><span className="mark">◈</span> Quadra Stats</Link>
    <small>NBA · Dados demonstrativos</small>
  </nav></header><main>{children}</main></body></html>;
}
