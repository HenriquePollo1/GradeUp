const ATUALIZACOES = [
  {
    versao: '1.2.0',
    data: '24/08/2026',
    itens: [
      'Novo popup de novidades exibido ao abrir o app',
      'Melhorias de desempenho na geração de escalas',
      'Correções visuais no calendário',
    ],
  },
  {
    versao: '1.1.0',
    data: '10/08/2026',
    itens: [
      'Solicitações de folga com aprovação do gerente',
      'Cadastro de contas para funcionários',
    ],
  },
  {
    versao: '1.0.0',
    data: '01/08/2026',
    itens: ['Lançamento inicial do gradeUp'],
  },
]

export default function ChangelogModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Novidades do gradeUp
            </h2>
            <p className="text-sm text-slate-500">
              Confira as últimas atualizações
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <ol className="mt-5 space-y-5 border-l border-slate-200 pl-5">
          {ATUALIZACOES.map((atualizacao, i) => (
            <li key={atualizacao.versao} className="relative">
              <span
                className={`absolute -left-[26px] top-1 h-3 w-3 rounded-full border-2 border-white ${
                  i === 0 ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
              <div className="flex items-baseline gap-2">
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                    i === 0
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  v{atualizacao.versao}
                </span>
                <span className="text-xs text-slate-400">
                  {atualizacao.data}
                </span>
              </div>
              <ul className="mt-2 space-y-1">
                {atualizacao.itens.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-slate-700"
                  >
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Entendi
        </button>
      </div>
    </div>
  )
}
