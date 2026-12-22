import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="state-card">
      <h1>Página não encontrada</h1>
      <p>Escolha uma partida disponível no calendário.</p>
      <Link className="btn-primary" href="/">
        Voltar às partidas
      </Link>
    </div>
  );
}
