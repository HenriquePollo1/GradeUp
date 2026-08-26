import { useState } from 'react'
import EmployeeManager from './components/EmployeeManager'
import TimeOffForm from './components/TimeOffForm'
import ScheduleCalendar from './components/ScheduleCalendar'
import EscalaGenerator from './components/EscalaGenerator'
import PendingRequests from './components/PendingRequests'
import EmployeePortal from './components/EmployeePortal'
import ManagerLogin from './components/ManagerLogin'
import LoginScreen from './components/LoginScreen'
import ChangelogModal from './components/ChangelogModal'
import { useLocalStorage } from './hooks/useLocalStorage'
import { hashSenha } from './utils/auth'

export default function App() {
  const [employees, setEmployees] = useLocalStorage('gradeup:funcionarios', [])
  const [timeOffs, setTimeOffs] = useLocalStorage('gradeup:folgas', [])
  const [escalasAplicadas, setEscalasAplicadas] = useLocalStorage(
    'gradeup:escalas-aplicadas',
    []
  )
  const [solicitacoes, setSolicitacoes] = useLocalStorage(
    'gradeup:solicitacoes',
    []
  )
  const [contas, setContas] = useLocalStorage('gradeup:contas', [])
  const [tela, setTela] = useState('login')
  const [gerenteAutenticado, setGerenteAutenticado] = useState(false)
  const [sessao, setSessao] = useState(null)
  const [mostrarNovidades, setMostrarNovidades] = useState(true)

  function adicionarFuncionario(nome, genero, preferencias = []) {
    setEmployees((prev) => [
      ...prev,
      { id: crypto.randomUUID(), nome, genero, preferencias },
    ])
  }

  function adicionarFuncionariosEmLote(funcionarios) {
    setEmployees((prev) => [
      ...prev,
      ...funcionarios.map((f) => ({
        id: crypto.randomUUID(),
        nome: f.nome,
        genero: f.genero,
        preferencias: [],
      })),
    ])
  }

  function removerFuncionario(id) {
    setEmployees((prev) => prev.filter((e) => e.id !== id))
    setTimeOffs((prev) => prev.filter((f) => f.funcionarioId !== id))
    setSolicitacoes((prev) => prev.filter((s) => s.funcionarioId !== id))
    setContas((prev) => prev.filter((c) => c.funcionarioId !== id))
    if (sessao === id) {
      setSessao(null)
    }
  }

  function limparFuncionarios() {
    setEmployees([])
    setTimeOffs([])
    setEscalasAplicadas([])
    setSolicitacoes([])
    setContas([])
    setSessao(null)
  }

  function adicionarFolga(solicitacao) {
    setTimeOffs((prev) => [
      ...prev,
      { id: crypto.randomUUID(), ...solicitacao },
    ])
  }

  function adicionarEscalas({ escalaId, mes, ano, folgas }) {
    setTimeOffs((prev) => [...prev, ...folgas])
    setEscalasAplicadas((prev) => [
      ...prev,
      {
        id: escalaId,
        mes,
        ano,
        criadoEm: Date.now(),
        qtdFolgas: folgas.length,
      },
    ])
  }

  function removerEscala(id) {
    setTimeOffs((prev) => prev.filter((f) => f.escalaId !== id))
    setEscalasAplicadas((prev) => prev.filter((e) => e.id !== id))
  }

  function removerTodasEscalas() {
    setTimeOffs((prev) => prev.filter((f) => !f.escalaId))
    setEscalasAplicadas([])
  }

  function alternarFolgaManual(funcionarioId, iso) {
    setTimeOffs((prev) => {
      const existente = prev.find(
        (f) =>
          f.funcionarioId === funcionarioId &&
          !f.escalaId &&
          f.dataInicio <= iso &&
          f.dataFim >= iso
      )
      if (existente) {
        return prev.filter((f) => f.id !== existente.id)
      }
      return [
        ...prev,
        {
          id: crypto.randomUUID(),
          funcionarioId,
          tipo: 'folga',
          dataInicio: iso,
          dataFim: iso,
        },
      ]
    })
  }

  function editarPreferencias(id, preferencias) {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, preferencias } : e))
    )
  }

  function criarSolicitacao(dados) {
    setSolicitacoes((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        ...dados,
        status: 'pendente',
        criadoEm: Date.now(),
      },
    ])
  }

  function aprovarSolicitacao(id) {
    const sol = solicitacoes.find((s) => s.id === id)
    if (!sol || sol.status !== 'pendente') return
    setTimeOffs((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        funcionarioId: sol.funcionarioId,
        tipo: sol.tipo,
        dataInicio: sol.dataInicio,
        dataFim: sol.dataFim,
      },
    ])
    setSolicitacoes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'aprovada' } : s))
    )
  }

  function recusarSolicitacao(id) {
    setSolicitacoes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'recusada' } : s))
    )
  }

  function cancelarSolicitacao(id) {
    setSolicitacoes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'cancelada' } : s))
    )
  }

  function criarConta({ funcionarioId, usuario, senha }) {
    setContas((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        funcionarioId,
        usuario,
        senha: hashSenha(senha),
      },
    ])
    setSessao(funcionarioId)
  }

  function entrarConta(funcionarioId) {
    setSessao(funcionarioId)
  }

  function sairConta() {
    setSessao(null)
    setTela('login')
  }

  function voltarParaLogin() {
    setTela('login')
    setGerenteAutenticado(false)
    setSessao(null)
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {mostrarNovidades && (
        <ChangelogModal onClose={() => setMostrarNovidades(false)} />
      )}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">gradeUp</h1>
            <p className="text-sm text-slate-500">
              Controle de férias e folgas da equipe
            </p>
          </div>
          {tela !== 'login' && (
            <button
              type="button"
              onClick={voltarParaLogin}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Sair
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {tela === 'login' && <LoginScreen onSelecionar={setTela} />}
        {tela === 'funcionario' && (
          <EmployeePortal
            employees={employees}
            contas={contas}
            sessao={sessao}
            timeOffs={timeOffs}
            solicitacoes={solicitacoes}
            onEntrar={entrarConta}
            onRegistrar={criarConta}
            onSair={sairConta}
            onVoltar={voltarParaLogin}
            onCriarSolicitacao={criarSolicitacao}
            onCancelarSolicitacao={cancelarSolicitacao}
          />
        )}
        {tela === 'gerente' && !gerenteAutenticado && (
          <ManagerLogin
            onEntrar={() => setGerenteAutenticado(true)}
            onVoltar={voltarParaLogin}
          />
        )}
        {tela === 'gerente' && gerenteAutenticado && (
          <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
            {solicitacoes.some((s) => s.status === 'pendente') && (
              <div className="lg:col-span-2">
                <PendingRequests
                  solicitacoes={solicitacoes}
                  employees={employees}
                  onAprovar={aprovarSolicitacao}
                  onRecusar={recusarSolicitacao}
                />
              </div>
            )}
            <div className="space-y-6">
              <EmployeeManager
                employees={employees}
                contas={contas}
                onAdd={adicionarFuncionario}
                onRemove={removerFuncionario}
                onLimparTodos={limparFuncionarios}
                onEditarPreferencias={editarPreferencias}
              />
              <TimeOffForm employees={employees} onSubmit={adicionarFolga} />
            </div>
            <ScheduleCalendar employees={employees} timeOffs={timeOffs} />
            <div className="lg:col-span-2">
              <EscalaGenerator
                employees={employees}
                timeOffs={timeOffs}
                escalasAplicadas={escalasAplicadas}
                onAplicar={adicionarEscalas}
                onRemover={removerEscala}
                onRemoverTodas={removerTodasEscalas}
                onToggleFolga={alternarFolgaManual}
                onCadastrarEmLote={adicionarFuncionariosEmLote}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
