import { useState } from 'react'

const TIPOS = [
  { valor: 'ferias', rotulo: 'Férias' },
  { valor: 'folga', rotulo: 'Folga' },
  { valor: 'licenca', rotulo: 'Licença' },
]

const CAMPO =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200'

export default function TimeOffForm({ employees, onSubmit }) {
  const [funcionarioId, setFuncionarioId] = useState('')
  const [tipo, setTipo] = useState('ferias')
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [erro, setErro] = useState('')

  function handleSubmit(e) {
    e.preventDefault()

    if (!funcionarioId || !dataInicio || !dataFim) {
      setErro('Selecione o funcionário e informe as duas datas.')
      return
    }
    if (dataFim < dataInicio) {
      setErro('A data final não pode ser anterior à inicial.')
      return
    }

    setErro('')
    onSubmit({ funcionarioId, tipo, dataInicio, dataFim })
    setFuncionarioId('')
    setTipo('ferias')
    setDataInicio('')
    setDataFim('')
  }

  if (employees.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Nova solicitação</h2>
        <p className="mt-3 text-sm text-slate-500">
          Cadastre um funcionário antes de solicitar folgas.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">Nova solicitação</h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <select
          value={funcionarioId}
          onChange={(e) => setFuncionarioId(e.target.value)}
          className={CAMPO}
        >
          <option value="">Selecione o funcionário</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.nome}
            </option>
          ))}
        </select>

        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={CAMPO}>
          {TIPOS.map((t) => (
            <option key={t.valor} value={t.valor}>
              {t.rotulo}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs font-medium text-slate-600">
            Início
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className={`${CAMPO} mt-1`}
            />
          </label>
          <label className="block text-xs font-medium text-slate-600">
            Fim
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className={`${CAMPO} mt-1`}
            />
          </label>
        </div>

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Solicitar
        </button>
      </form>
    </section>
  )
}
