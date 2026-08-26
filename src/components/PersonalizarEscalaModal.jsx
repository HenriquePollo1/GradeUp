import { useState } from 'react'
import {
  diasDoMes,
  formatarData,
  nomeDiaSemana,
} from '../utils/escala'

const DIAS_UTEIS = [1, 2, 3, 4, 5]

const CAMPO =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200'

export default function PersonalizarEscalaModal({
  employees,
  mes,
  ano,
  onConfirmar,
  onCancelar,
}) {
  const dias = diasDoMes(ano, mes)
  const [diasFixos, setDiasFixos] = useState({})
  const [extras, setExtras] = useState([])
  const [extraFuncId, setExtraFuncId] = useState('')
  const [extraData, setExtraData] = useState('')

  const qtdPersonalizacoes =
    Object.keys(diasFixos).length + extras.length

  function fixarDia(id, dia) {
    setDiasFixos((prev) => {
      const proximo = { ...prev }
      if (dia) {
        proximo[id] = Number(dia)
      } else {
        delete proximo[id]
      }
      return proximo
    })
  }

  function adicionarExtra() {
    if (!extraFuncId || !extraData) return
    if (
      extras.some(
        (e) => e.funcionarioId === extraFuncId && e.iso === extraData
      )
    ) {
      return
    }
    setExtras((prev) => [
      ...prev,
      { funcionarioId: extraFuncId, iso: extraData },
    ])
    setExtraData('')
  }

  function removerExtra(funcionarioId, iso) {
    setExtras((prev) =>
      prev.filter(
        (e) => !(e.funcionarioId === funcionarioId && e.iso === iso)
      )
    )
  }

  function confirmar() {
    const ids = new Set([
      ...Object.keys(diasFixos),
      ...extras.map((e) => e.funcionarioId),
    ])
    const personalizacoes = [...ids]
      .map((id) => ({
        funcionarioId: id,
        diaSemanaFixo: diasFixos[id] ?? null,
        datas: extras.filter((e) => e.funcionarioId === id).map((e) => e.iso),
      }))
      .filter((p) => p.diaSemanaFixo != null || p.datas.length > 0)
    onConfirmar(personalizacoes)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="border-b border-slate-100 p-5 pb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Confirmar geração da escala
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Antes de gerar, defina personalizações para o mês. Sem
            personalizações, a escala é gerada com as regras automáticas.
          </p>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Folga semanal fixa
            </h3>
            <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto rounded-lg border border-slate-100 p-2">
              {employees.map((emp) => (
                <li
                  key={emp.id}
                  className="flex items-center justify-between gap-3 rounded-lg px-2 py-1 hover:bg-slate-50"
                >
                  <span className="truncate text-sm text-slate-700">
                    {emp.nome}
                  </span>
                  <select
                    value={diasFixos[emp.id] ?? ''}
                    onChange={(e) => fixarDia(emp.id, e.target.value)}
                    className={`${CAMPO} w-40 shrink-0 py-1`}
                  >
                    <option value="">Automática</option>
                    {DIAS_UTEIS.map((d) => (
                      <option key={d} value={d}>
                        Folgar na {nomeDiaSemana(d)}
                      </option>
                    ))}
                  </select>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Dias extras de folga
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select
                value={extraFuncId}
                onChange={(e) => setExtraFuncId(e.target.value)}
                className={CAMPO}
              >
                <option value="">Selecione o funcionário</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nome}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={extraData}
                min={dias[0].iso}
                max={dias[dias.length - 1].iso}
                onChange={(e) => setExtraData(e.target.value)}
                className={CAMPO}
              />
              <button
                type="button"
                onClick={adicionarExtra}
                disabled={!extraFuncId || !extraData}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Adicionar
              </button>
            </div>

            {extras.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {extras.map((e) => (
                  <li
                    key={`${e.funcionarioId}-${e.iso}`}
                    className="flex items-center gap-2 rounded-full bg-emerald-50 py-1 pl-3 pr-1 text-sm text-emerald-800 ring-1 ring-emerald-200"
                  >
                    <span className="font-medium">
                      {employees.find((emp) => emp.id === e.funcionarioId)
                        ?.nome ?? '?'}
                    </span>
                    <span>folga em {formatarData(e.iso)}</span>
                    <button
                      type="button"
                      onClick={() => removerExtra(e.funcionarioId, e.iso)}
                      aria-label="Remover"
                      className="flex h-5 w-5 items-center justify-center rounded-full text-emerald-500 hover:bg-emerald-100 hover:text-emerald-700"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-5 pt-4">
          <span className="text-sm text-slate-400">
            {qtdPersonalizacoes > 0
              ? `${qtdPersonalizacoes} personalização(ões)`
              : 'Nenhuma personalização'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancelar}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmar}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Gerar escala
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
