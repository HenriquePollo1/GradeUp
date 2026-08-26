import { useState } from 'react'

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

const TIPOS = {
  ferias: { chip: 'bg-amber-100 text-amber-800', ponto: 'bg-amber-400', legenda: 'Férias' },
  folga: { chip: 'bg-sky-100 text-sky-800', ponto: 'bg-sky-400', legenda: 'Folga' },
  licenca: { chip: 'bg-violet-100 text-violet-800', ponto: 'bg-violet-400', legenda: 'Licença' },
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function paraIso(ano, mes, dia) {
  return `${ano}-${pad(mes + 1)}-${pad(dia)}`
}

function nomeCurto(nomeCompleto) {
  return nomeCompleto?.split(' ')[0] ?? '?'
}

function CelulaDia({ dia, ehHoje, folgas, employees }) {
  const visiveis = folgas.slice(0, 3)
  const extras = folgas.length - visiveis.length

  return (
    <div
      className={`min-h-24 bg-white p-1 ${ehHoje ? 'ring-2 ring-inset ring-emerald-400' : ''}`}
    >
      <span
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
          ehHoje ? 'bg-emerald-500 font-semibold text-white' : 'text-slate-600'
        }`}
      >
        {dia}
      </span>
      <div className="mt-1 space-y-0.5">
        {visiveis.map((f) => {
          const nome = employees.find((e) => e.id === f.funcionarioId)?.nome ?? '?'
          return (
            <span
              key={f.id}
              title={`${nome} · ${TIPOS[f.tipo]?.legenda ?? f.tipo}`}
              className={`block truncate rounded px-1 py-0.5 text-[10px] ${
                TIPOS[f.tipo]?.chip ?? 'bg-slate-100 text-slate-600'
              }`}
            >
              {nomeCurto(nome)}
            </span>
          )
        })}
        {extras > 0 && (
          <span className="block px-1 text-[10px] text-slate-400">+{extras}</span>
        )}
      </div>
    </div>
  )
}

export default function ScheduleCalendar({ employees, timeOffs }) {
  const hoje = new Date()
  const [ano, setAno] = useState(hoje.getFullYear())
  const [mes, setMes] = useState(hoje.getMonth())

  function navegarMes(delta) {
    let novoMes = mes + delta
    let novoAno = ano
    if (novoMes < 0) {
      novoMes = 11
      novoAno -= 1
    } else if (novoMes > 11) {
      novoMes = 0
      novoAno += 1
    }
    setMes(novoMes)
    setAno(novoAno)
  }

  const primeiroDiaSemana = new Date(ano, mes, 1).getDay()
  const totalDias = new Date(ano, mes + 1, 0).getDate()
  const celulas = [
    ...Array.from({ length: primeiroDiaSemana }, () => null),
    ...Array.from({ length: totalDias }, (_, i) => i + 1),
  ]

  const hojeIso = paraIso(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())

  function folgasNoDia(dia) {
    const iso = paraIso(ano, mes, dia)
    return timeOffs.filter((f) => iso >= f.dataInicio && iso <= f.dataFim)
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">
          {MESES[mes]} de {ano}
        </h2>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => navegarMes(-1)}
            aria-label="Mês anterior"
            className="rounded-lg border border-slate-200 px-3 py-1 text-slate-600 hover:bg-slate-50"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => navegarMes(1)}
            aria-label="Próximo mês"
            className="rounded-lg border border-slate-200 px-3 py-1 text-slate-600 hover:bg-slate-50"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 text-center text-xs font-medium text-slate-500">
        {DIAS_SEMANA.map((d) => (
          <div key={d} className="bg-slate-50 py-2">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px border-x border-b border-slate-200 bg-slate-200">
        {celulas.map((dia, indice) =>
          dia === null ? (
            <div key={`vazio-${indice}`} className="min-h-24 bg-white/60" />
          ) : (
            <CelulaDia
              key={paraIso(ano, mes, dia)}
              dia={dia}
              ehHoje={paraIso(ano, mes, dia) === hojeIso}
              folgas={folgasNoDia(dia)}
              employees={employees}
            />
          ),
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
        {Object.entries(TIPOS).map(([valor, info]) => (
          <span key={valor} className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${info.ponto}`} />
            {info.legenda}
          </span>
        ))}
      </div>
    </section>
  )
}
