const OPCOES = [
  {
    valor: 'gerente',
    titulo: 'Gerente',
    descricao: 'Gerencie a equipe, folgas e a escala de trabalho.',
    borda: 'hover:border-sky-400 hover:shadow-sky-100/60',
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
        />
      </svg>
    ),
  },
  {
    valor: 'funcionario',
    titulo: 'Funcionário',
    descricao: 'Consulte suas folgas e envie solicitações de férias.',
    borda: 'hover:border-emerald-400 hover:shadow-emerald-100/60',
    icone: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
        />
      </svg>
    ),
  },
]

export default function LoginScreen({ onSelecionar }) {
  return (
    <section className="mx-auto max-w-lg">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-center text-xl font-semibold text-slate-800">
          Bem-vindo ao gradeUp
        </h2>
        <p className="mt-1 text-center text-sm text-slate-500">
          Como você deseja acessar?
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {OPCOES.map((opcao) => (
            <button
              key={opcao.valor}
              type="button"
              onClick={() => onSelecionar(opcao.valor)}
              className={`flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${opcao.borda}`}
            >
              <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
                {opcao.icone}
              </span>
              <span className="text-base font-semibold text-slate-800">
                {opcao.titulo}
              </span>
              <span className="text-xs leading-relaxed text-slate-500">
                {opcao.descricao}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
