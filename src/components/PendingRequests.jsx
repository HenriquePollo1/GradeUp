import { formatarData } from '../utils/escala'

const TIPO_ROTULO = {
  ferias: 'Férias',
  folga: 'Folga',
  licenca: 'Licença',
}

function periodo(sol) {
  return sol.dataInicio === sol.dataFim
    ? formatarData(sol.dataInicio)
    : `${formatarData(sol.dataInicio)} – ${formatarData(sol.dataFim)}`
}

export default function PendingRequests({
  solicitacoes,
  employees,
  onAprovar,
  onRecusar,
}) {
  const pendentes = solicitacoes
    .filter((s) => s.status === 'pendente')
    .sort((a, b) => a.criadoEm - b.criadoEm)

  if (pendentes.length === 0) {
    return null
  }

  function nomeDe(id) {
    return employees.find((e) => e.id === id)?.nome ?? '?'
  }

  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-amber-900">
        Solicitações pendentes ({pendentes.length})
      </h2>
      <ul className="mt-4 space-y-2">
        {pendentes.map((sol) => (
          <li
            key={sol.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-100 bg-white px-3 py-2"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-700">
                {nomeDe(sol.funcionarioId).charAt(0).toUpperCase()}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-slate-800">
                  {nomeDe(sol.funcionarioId)}
                </span>
                <span className="text-xs text-slate-500">
                  {TIPO_ROTULO[sol.tipo] ?? sol.tipo} · {periodo(sol)}
                </span>
              </span>
            </span>
            <span className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => onAprovar(sol.id)}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Aprovar
              </button>
              <button
                type="button"
                onClick={() => onRecusar(sol.id)}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                Recusar
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
