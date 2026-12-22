'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Partidas' },
  { href: '/jogadores', label: 'Jogadores' },
  { href: '/futebol', label: 'Futebol' },
  { href: '/times', label: 'Times' },
];

export function SiteNavigation() {
  const pathname = usePathname();
  return (
    <div className="primary-nav" aria-label="Navegação principal">
      {items.map(({ href, label }) => {
        const active = href === '/' ? pathname === '/' || pathname.startsWith('/partidas/') : pathname === href || pathname.startsWith(`${href}/`);
        return <Link key={href} href={href} aria-current={active ? 'page' : undefined}>{label}</Link>;
      })}
    </div>
  );
}
