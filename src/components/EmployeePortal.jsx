import { useState } from 'react'
import TimeOffForm from './TimeOffForm'
import StatusBadge from './StatusBadge'
import { formatarData } from '../utils/escala'
import { hashSenha, normalizarUsuario } from '../utils/auth'

const TIPO_CORES = {
  ferias: 'bg-amber-100 text-amber-800',
  folga: 'bg-sky-100 text-sky-800',
  licenca: 'bg-violet-100 text-violet-800',
}

const TIPO_ROTULO = {
  ferias: 'Férias',
  folga: 'Folga',
  licenca: 'Licença',
}

const CAMPO =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200'

function periodo(f) {
  return f.dataInicio === f.dataFim
    ? formatarData(f.dataInicio)
    : `${formatarData(f.dataInicio)} – ${formatarData(f.dataFim)}`
}

export default function EmployeePortal({
  employees,
  contas,
  sessao,
  timeOffs,
  solicitacoes,
  onEntrar,
  onRegistrar,
  onSair,
  onVoltar,
  onCriarSolicitacao,
  onCancelarSolicitacao,
}) {
  const [modo, setModo] = useState('login')
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [funcionarioNovoId, setFuncionarioNovoId] = useState('')
  const [erro, setErro] = useState('')

  const atual = employees.find((e) => e.id === sessao) ?? null

  if (atual) {
    return (
      <PortalLogado
        atual={atual}
        timeOffs={timeOffs}
        solicitacoes={solicitacoes}
        onSair={onSair}
        onCriarSolicitacao={onCriarSolicitacao}
        onCancelarSolicitacao={onCancelarSolicitacao}
      />
    )
  }

  const idsComConta = new Set(contas.map((c) => c.funcionarioId))
  const semConta = employees.filter((e) => !idsComConta.has(e.id))

  function entrar(e) {
    e.preventDefault()
    const conta = contas.find(
      (c) => normalizarUsuario(c.usuario) === normalizarUsuario(usuario)
    )
    if (!conta || conta.senha !== hashSenha(senha)) {
      setErro('Usuário ou senha incorretos.')
      return
    }
    setErro('')
    setSenha('')
    onEntrar(conta.funcionarioId)
  }

  function registrar(e) {
    e.preventDefault()
    if (!funcionarioNovoId) {
      setErro('Selecione seu nome na lista.')
      return
    }
    if (usuario.trim().length < 3) {
      setErro('O usuário precisa ter pelo menos 3 caracteres.')
      return
    }
    if (senha.length < 4) {
      setErro('A senha precisa ter pelo menos 4 caracteres.')
      return
    }
    if (senha !== confirmacao) {
      setErro('As senhas não conferem.')
      return
    }
    if (
      contas.some(
        (c) => normalizarUsuario(c.usuario) === normalizarUsuario(usuario)
      )
    ) {
      setErro('Este usuário já está em uso.')
      return
    }
    setErro('')
    onRegistrar({
      funcionarioId: funcionarioNovoId,
      usuario: usuario.trim(),
      senha,
    })
    setUsuario('')
    setSenha('')
    setConfirmacao('')
    setFuncionarioNovoId('')
  }

  function alternarModo(novoModo) {
    setModo(novoModo)
    setErro('')
  }

  return (
    <section className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      {employees.length === 0 ? (
        <p className="mt-5 text-center text-sm text-slate-500">
          Nenhum funcionário cadastrado ainda. Peça ao gerente para cadastrar a
          equipe.
        </p>
      ) : modo === 'login' ? (
        <form onSubmit={entrar} className="mt-5 space-y-3">
          <input
            type="text"
            value={usuario}
            onChange={(e) => {
              setUsuario(e.target.value)
              setErro('')
            }}
            placeholder="Usuário"
            autoFocus
            autoComplete="username"
            className={CAMPO}
          />
          <input
            type="password"
            value={senha}
            onChange={(e) => {
              setSenha(e.target.value)
              setErro('')
            }}
            placeholder="Senha"
            autoComplete="current-password"
            className={CAMPO}
          />
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Entrar
          </button>
          {semConta.length > 0 && (
            <button
              type="button"
              onClick={() => alternarModo('registrar')}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Criar conta
            </button>
          )}
        </form>
      ) : semConta.length === 0 ? (
        <p className="mt-5 text-center text-sm text-slate-500">
          Todos os funcionários já possuem conta. Fale com o gerente se algo
          estiver errado.
        </p>
      ) : (
        <form onSubmit={registrar} className="mt-5 space-y-3">
          <select
            value={funcionarioNovoId}
            onChange={(e) => {
              setFuncionarioNovoId(e.target.value)
              setErro('')
            }}
            className={CAMPO}
          >
            <option value="">Selecione seu nome</option>
            {[...semConta]
              .sort((a, b) => a.nome.localeCompare(b.nome))
              .map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.nome}
                </option>
              ))}
          </select>
          <input
            type="text"
            value={usuario}
            onChange={(e) => {
              setUsuario(e.target.value)
              setErro('')
            }}
            placeholder="Usuário (mín. 3 caracteres)"
            autoComplete="username"
            className={CAMPO}
          />
          <input
            type="password"
            value={senha}
            onChange={(e) => {
              setSenha(e.target.value)
              setErro('')
            }}
            placeholder="Senha (mín. 4 caracteres)"
            autoComplete="new-password"
            className={CAMPO}
          />
          <input
            type="password"
            value={confirmacao}
            onChange={(e) => {
              setConfirmacao(e.target.value)
              setErro('')
            }}
            placeholder="Confirmar senha"
            autoComplete="new-password"
            className={CAMPO}
          />
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Criar conta e entrar
          </button>
          <button
            type="button"
            onClick={() => alternarModo('login')}
            className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Já tenho conta
          </button>
          <p className="text-center text-xs text-slate-400">
            Sua conta fica vinculada ao seu nome na equipe.
          </p>
        </form>
      )}
      {onVoltar && (
        <button
          type="button"
          onClick={onVoltar}
          className="mt-4 w-full text-center text-xs font-medium text-slate-400 hover:text-slate-600"
        >
          Voltar
        </button>
      )}
    </section>
  )
}

function PortalLogado({
  atual,
  timeOffs,
  solicitacoes,
  onSair,
  onCriarSolicitacao,
  onCancelarSolicitacao,
}) {
  const minhasFolgas = timeOffs
    .filter((f) => f.funcionarioId === atual.id)
    .sort((a, b) => (a.dataInicio < b.dataInicio ? -1 : 1))

  const minhasSolicitacoes = solicitacoes
    .filter((s) => s.funcionarioId === atual.id)
    .sort((a, b) => b.criadoEm - a.criadoEm)

  function enviarSolicitacao(dados) {
    onCriarSolicitacao({ ...dados, funcionarioId: atual.id })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <p className="text-sm text-slate-600">
          Olá, <strong className="text-slate-900">{atual.nome}</strong>! Aqui
          você vê suas folgas e envia solicitações.
        </p>
        <button
          type="button"
          onClick={onSair}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          Sair da conta
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <TimeOffForm employees={[atual]} onSubmit={enviarSolicitacao} />

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
              Minhas solicitações
            </h2>
            {minhasSolicitacoes.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Você ainda não enviou solicitações.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {minhasSolicitacoes.map((sol) => (
                  <li
                    key={sol.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm text-slate-700">
                        {periodo(sol)}
                      </span>
                      <span
                        className={`w-fit rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                          TIPO_CORES[sol.tipo] ?? ''
                        }`}
                      >
                        {TIPO_ROTULO[sol.tipo] ?? sol.tipo}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={sol.status} />
                      {sol.status === 'pendente' && (
                        <button
                          type="button"
                          onClick={() => onCancelarSolicitacao(sol.id)}
                          aria-label="Cancelar solicitação"
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Minhas folgas</h2>
          {minhasFolgas.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              Nenhuma folga registrada para você neste momento.
            </p>
          ) : (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {minhasFolgas.map((f) => (
                <li
                  key={f.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2"
                >
                  <span className="text-sm font-medium text-slate-700">
                    {periodo(f)}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      TIPO_CORES[f.tipo] ?? 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {TIPO_ROTULO[f.tipo] ?? f.tipo}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
