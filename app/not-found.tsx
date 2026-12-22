import Link from 'next/link';

export default function NotFound() {
  return <><h1>Página não encontrada</h1><p>Escolha uma partida disponível.</p><Link className="back" href="/">Voltar às partidas</Link></>;
}
