import { useState } from 'react'

const CAMPO =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200'

const DIAS_PREFERENCIA = [
  { valor: 1, rotulo: 'Seg' },
  { valor: 2, rotulo: 'Ter' },
  { valor: 3, rotulo: 'Qua' },
  { valor: 4, rotulo: 'Qui' },
  { valor: 5, rotulo: 'Sex' },
]

function BadgeGenero({ genero }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
        genero === 'mulher'
          ? 'bg-violet-100 text-violet-700'
          : 'bg-sky-100 text-sky-700'
      }`}
    >
      {genero === 'mulher' ? 'Mulher' : 'Homem'}
    </span>
  )
}

export default function EmployeeManager({
  employees,
  contas = [],
  onAdd,
  onRemove,
  onLimparTodos,
  onEditarPreferencias,
}) {
  const [nome, setNome] = useState('')
  const [genero, setGenero] = useState('mulher')
  const [preferencias, setPreferencias] = useState([])
  const [editandoId, setEditandoId] = useState(null)
  const [prefsEdicao, setPrefsEdicao] = useState([])

  function alternarDe(dia) {
    setPreferencias((prev) =>
      prev.includes(dia)
        ? prev.filter((d) => d !== dia)
        : [...prev, dia].sort((a, b) => a - b)
    )
  }

  function alternarEdicao(dia) {
    setPrefsEdicao((prev) =>
      prev.includes(dia)
        ? prev.filter((d) => d !== dia)
        : [...prev, dia].sort((a, b) => a - b)
    )
  }

  function iniciarEdicao(emp) {
    setEditandoId(emp.id)
    setPrefsEdicao(Array.isArray(emp.preferencias) ? [...emp.preferencias] : [])
  }

  function salvarEdicao() {
    onEditarPreferencias(editandoId, prefsEdicao)
    setEditandoId(null)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!nome.trim()) return
    onAdd(nome.trim(), genero, preferencias)
    setNome('')
    setPreferencias([])
  }

  function limparTodos() {
    if (
      window.confirm(
        'Remover todos os funcionários? As folgas e escalas aplicadas também serão apagadas.'
      )
    ) {
      onLimparTodos()
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">Funcionários</h2>
        {employees.length > 0 && (
          <button
            type="button"
            onClick={limparTodos}
            className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Limpar todos
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-2">
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome do funcionário"
          className={`w-full ${CAMPO}`}
        />
        <div className="flex gap-2">
          <select
            value={genero}
            onChange={(e) => setGenero(e.target.value)}
            className={`${CAMPO} w-full`}
          >
            <option value="mulher">Mulher</option>
            <option value="homem">Homem</option>
          </select>
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Adicionar
          </button>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">
            Preferência de folga (opcional)
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {DIAS_PREFERENCIA.map((d) => (
              <button
                key={d.valor}
                type="button"
                onClick={() => alternarDe(d.valor)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                  preferencias.includes(d.valor)
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {d.rotulo}
              </button>
            ))}
          </div>
        </div>
      </form>

      {employees.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          Nenhum funcionário cadastrado ainda.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {employees.map((emp) => (
            <li
              key={emp.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
            >
              {editandoId === emp.id ? (
                <span className="flex min-w-0 flex-col gap-2 py-1">
                  <span className="text-xs font-medium text-slate-500">
                    Preferências de {emp.nome}
                  </span>
                  <span className="flex flex-wrap gap-1">
                    {DIAS_PREFERENCIA.map((d) => (
                      <button
                        key={d.valor}
                        type="button"
                        onClick={() => alternarEdicao(d.valor)}
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          prefsEdicao.includes(d.valor)
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-600 hover:bg-white'
                        }`}
                      >
                        {d.rotulo}
                      </button>
                    ))}
                  </span>
                  <span className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={salvarEdicao}
                      className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditandoId(null)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-white"
                    >
                      Cancelar
                    </button>
                  </span>
                </span>
              ) : (
                <span className="flex min-w-0 items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                    {emp.nome.charAt(0).toUpperCase()}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm text-slate-700">
                      {emp.nome}
                    </span>
                    {Array.isArray(emp.preferencias) &&
                      emp.preferencias.length > 0 && (
                        <span className="text-[10px] text-slate-400">
                          Prefere:{' '}
                          {emp.preferencias
                            .map(
                              (p) =>
                                DIAS_PREFERENCIA.find((d) => d.valor === p)
                                  ?.rotulo
                            )
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      )}
                  </span>
                </span>
              )}
                <span className="flex shrink-0 items-center gap-1.5">
                  {contas.some((c) => c.funcionarioId === emp.id) && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                      Acesso
                    </span>
                  )}
                  <BadgeGenero genero={emp.genero} />
                  {editandoId !== emp.id && (
                    <button
                      type="button"
                      onClick={() => iniciarEdicao(emp)}
                      aria-label={`Editar preferências de ${emp.nome}`}
                      className="rounded p-1 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600"
                    >
                      ✎
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemove(emp.id)}
                    aria-label={`Remover ${emp.nome}`}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
