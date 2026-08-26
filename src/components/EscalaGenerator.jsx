import { useMemo, useState } from 'react'
import {
  gerarEscala,
  nomeDiaSemana,
  formatarData,
  montarGrade,
} from '../utils/escala'
import { escalaParaCsv, gradeParaCsv, baixarCsv } from '../utils/csv'
import { imprimirGradePdf } from '../utils/pdf'
import PersonalizarEscalaModal from './PersonalizarEscalaModal'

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

const QTD_HOMENS_EXEMPLO = 15
const QTD_MULHERES_EXEMPLO = 15

const DIAS_ABR = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

const CAMPO =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200'

const BOTAO_PRIMARIO =
  'rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40'

const BOTAO_SECUNDARIO =
  'rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40'

function exemplosEquipe() {
  const homens = Array.from({ length: QTD_HOMENS_EXEMPLO }, (_, i) => ({
    nome: `Funcionário ${String(i + 1).padStart(2, '0')}`,
    genero: 'homem',
  }))
  const mulheres = Array.from({ length: QTD_MULHERES_EXEMPLO }, (_, i) => ({
    nome: `Funcionária ${String(i + QTD_HOMENS_EXEMPLO + 1).padStart(2, '0')}`,
    genero: 'mulher',
  }))
  return [...homens, ...mulheres]
}

function contagemPorDomingo(escala) {
  const contagem = {}
  for (const linha of escala.linhas) {
    for (const data of linha.domingos) {
      contagem[data] = (contagem[data] ?? 0) + 1
    }
  }
  return Object.entries(contagem).sort(([a], [b]) => (a < b ? -1 : 1))
}

export default function EscalaGenerator({
  employees,
  timeOffs,
  escalasAplicadas,
  onAplicar,
  onRemover,
  onRemoverTodas,
  onToggleFolga,
  onCadastrarEmLote,
}) {
  const hoje = new Date()
  const [mes, setMes] = useState(hoje.getMonth())
  const [ano, setAno] = useState(hoje.getFullYear())
  const [escala, setEscala] = useState(null)
  const [aplicado, setAplicado] = useState(false)
  const [mostrarPersonalizacao, setMostrarPersonalizacao] = useState(false)

  const grade = useMemo(
    () => (escala ? montarGrade(escala, Number(ano), Number(mes), timeOffs) : null),
    [escala, ano, mes, timeOffs]
  )

  const anosDisponiveis = [hoje.getFullYear(), hoje.getFullYear() + 1]

  function gerar() {
    setMostrarPersonalizacao(true)
  }

  function confirmarGeracao(personalizacoes) {
    setMostrarPersonalizacao(false)
    setEscala(
      gerarEscala(employees, Number(ano), Number(mes), personalizacoes)
    )
    setAplicado(false)
  }

  function limpar() {
    setEscala(null)
    setAplicado(false)
  }

  function aplicar() {
    onAplicar({
      escalaId: escala.escalaId,
      mes: Number(mes),
      ano: Number(ano),
      folgas: escala.folgas,
    })
    setAplicado(true)
  }

  function baixar() {
    baixarCsv(
      escalaParaCsv(escala),
      `escala-${MESES[Number(mes)].toLowerCase()}-${ano}.csv`
    )
  }

  function baixarExcel() {
    baixarCsv(
      gradeParaCsv(grade),
      `grade-mensal-${MESES[Number(mes)].toLowerCase()}-${ano}.csv`
    )
  }

  function exportarPdf() {
    imprimirGradePdf(
      grade,
      `Grade mensal de folgas – ${MESES[Number(mes)].toLowerCase()} de ${ano}`
    )
  }

  const jaAplicada =
    escala != null &&
    escalasAplicadas.some((e) => e.id === escala.escalaId)

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-800">
          Gerador de escala
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mes}
            onChange={(e) => setMes(e.target.value)}
            className={CAMPO}
          >
            {MESES.map((nome, indice) => (
              <option key={nome} value={indice}>
                {nome}
              </option>
            ))}
          </select>
          <select
            value={ano}
            onChange={(e) => setAno(e.target.value)}
            className={CAMPO}
          >
            {anosDisponiveis.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={gerar}
            disabled={employees.length === 0}
            className={BOTAO_PRIMARIO}
          >
            Gerar escala
          </button>
          <button
            type="button"
            onClick={limpar}
            disabled={!escala}
            className={BOTAO_SECUNDARIO}
          >
            Limpar
          </button>
        </div>
      </div>

      {employees.length === 0 ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-4">
          <p className="text-sm text-slate-500">
            Nenhum funcionário cadastrado. Popule a equipe com exemplos para
            testar o gerador.
          </p>
          <button
            type="button"
            onClick={() => onCadastrarEmLote(exemplosEquipe())}
            className={BOTAO_SECUNDARIO}
          >
            Cadastrar 30 de exemplo
          </button>
        </div>
      ) : (
        <p className="mt-3 text-sm text-slate-500">
          {employees.length} funcionários · folga semanal entre segunda e
          sexta (respeitando as preferências de cada funcionário) · homens
          folgam um domingo no mês; mulheres folgam em domingos alternados (um
          sim, um não) · sábado ninguém folga e ninguém tem dois dias de folga
          seguidos.
        </p>
      )}

      {escala && (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-slate-500">
              Escala{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                {escala.escalaId.slice(0, 8)}
              </code>{' '}
              · {escala.folgas.length} folgas para{' '}
              {MESES[Number(mes)].toLowerCase()} de {ano}.
            </span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={baixar} className={BOTAO_SECUNDARIO}>
                Baixar CSV
              </button>
              <button
                type="button"
                onClick={baixarExcel}
                disabled={!grade}
                className={BOTAO_SECUNDARIO}
              >
                Baixar Excel
              </button>
              <button
                type="button"
                onClick={exportarPdf}
                disabled={!grade}
                className={BOTAO_SECUNDARIO}
              >
                PDF / Imprimir
              </button>
              <button
                type="button"
                onClick={aplicar}
                disabled={aplicado || jaAplicada}
                className={BOTAO_PRIMARIO}
              >
                {aplicado || jaAplicada ? 'Aplicada' : 'Aplicar ao calendário'}
              </button>
            </div>
          </div>

          {aplicado && !jaAplicada && (
            <p className="mt-2 text-sm text-emerald-600">
              Folgas adicionadas ao calendário com sucesso.
            </p>
          )}
          {jaAplicada && (
            <p className="mt-2 text-sm text-sky-600">
              Esta escala já está aplicada ao calendário.
            </p>
          )}

          <div className="mt-4 max-h-96 overflow-auto rounded-lg border border-slate-100">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50">
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-2">Funcionário</th>
                  <th className="px-4 py-2">Sexo</th>
                  <th className="px-4 py-2">Folga semanal</th>
                  <th className="px-4 py-2">Domingos de folga</th>
                  <th className="px-4 py-2">Dias extras</th>
                </tr>
              </thead>
              <tbody>
                {escala.linhas.map((l) => (
                  <tr key={l.funcionarioId} className="border-t border-slate-50">
                    <td className="px-4 py-2 text-slate-700">{l.nome}</td>
                    <td className="px-4 py-2 text-slate-700">{l.genero === 'mulher' ? 'Mulher' : 'Homem'}</td>
                    <td className="px-4 py-2 text-slate-700">
                      {nomeDiaSemana(l.diaSemana)}
                    </td>
                    <td className="px-4 py-2 text-slate-700">
                      {l.domingos.map(formatarData).join(', ') || '-'}
                    </td>
                    <td className="px-4 py-2 text-slate-700">
                      {(l.extras ?? []).map(formatarData).join(', ') || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Cobertura nos domingos
            </p>
            <ul className="mt-2 space-y-1 text-sm text-slate-700">
              {contagemPorDomingo(escala).map(([data, qtd]) => (
                <li key={data}>
                  {formatarData(data)}: {qtd}{' '}
                  {qtd === 1 ? 'funcionário de folga' : 'funcionários de folga'}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Grade mensal · X = folga
              </p>
              <span className="text-[11px] text-slate-400">
                Clique em um dia livre para marcar ou desmarcar a folga de um
                funcionário.
              </span>
            </div>
            <div className="mt-2 max-h-96 overflow-auto rounded-lg border border-slate-100">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 min-w-36 border-b border-slate-200 bg-slate-50 px-3 py-2 text-left uppercase tracking-wide text-slate-500">
                      Funcionário
                    </th>
                    {grade.colunas.map((c) => (
                      <th
                        key={c.iso}
                        className={`border-b border-slate-200 px-1.5 py-1 text-center font-medium ${
                          c.diaSemana === 0 ? 'bg-slate-100' : 'bg-white'
                        }`}
                      >
                        <span className="block text-slate-700">{c.dia}</span>
                        <span className="block text-[10px] font-normal text-slate-400">
                          {DIAS_ABR[c.diaSemana]}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grade.linhas.map((l) => (
                    <tr key={l.funcionarioId}>
                      <td className="sticky left-0 z-10 whitespace-nowrap border-r border-slate-100 bg-white px-3 py-1.5 text-slate-700">
                        {l.nome}
                      </td>
                      {l.marcacoes.map((m, i) => {
                        const c = grade.colunas[i]
                        const ehDomingo = c.diaSemana === 0
                        const daEscala =
                          c.diaSemana === l.diaSemana ||
                          l.domingos.includes(c.iso) ||
                          (l.extras ?? []).includes(c.iso)
                        return (
                          <td
                            key={`${l.funcionarioId}-${i}`}
                            onClick={
                              daEscala
                                ? undefined
                                : () => onToggleFolga(l.funcionarioId, c.iso)
                            }
                            title={
                              daEscala
                                ? 'Definida pela escala gerada'
                                : 'Clique para marcar/desmarcar a folga'
                            }
                            className={`border-x border-slate-50 py-1.5 text-center ${
                              m
                                ? 'bg-emerald-50 font-bold text-emerald-600'
                                : ehDomingo
                                  ? 'bg-slate-50'
                                  : ''
                            } ${daEscala ? '' : 'cursor-pointer hover:bg-emerald-100'}`}
                          >
                            {m}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {escalasAplicadas.length > 0 && (
        <div className="mt-6 rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Escalas no calendário ({escalasAplicadas.length})
            </p>
            {escalasAplicadas.length > 1 && (
              <button
                type="button"
                onClick={onRemoverTodas}
                className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                Retirar todas
              </button>
            )}
          </div>
          <ul className="mt-3 space-y-2">
            {[...escalasAplicadas]
              .sort((a, b) => b.criadoEm - a.criadoEm)
              .map((e) => (
                <li
                  key={e.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
                >
                  <span className="flex min-w-0 flex-wrap items-center gap-2 text-sm text-slate-700">
                    <code className="rounded bg-white px-1.5 py-0.5 text-xs text-slate-500 ring-1 ring-slate-200">
                      {e.id.slice(0, 8)}
                    </code>
                    <span className="font-medium">
                      {MESES[e.mes]} de {e.ano}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span>{e.qtdFolgas} folgas</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-xs text-slate-400">
                      aplicada em {new Date(e.criadoEm).toLocaleString('pt-BR')}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemover(e.id)}
                    className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Retirar do calendário
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}

      {mostrarPersonalizacao && (
        <PersonalizarEscalaModal
          employees={employees}
          mes={Number(mes)}
          ano={Number(ano)}
          onConfirmar={confirmarGeracao}
          onCancelar={() => setMostrarPersonalizacao(false)}
        />
      )}
    </section>
  )
}
