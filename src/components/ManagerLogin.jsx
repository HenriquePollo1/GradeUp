import { useState } from 'react'
import { SENHA_GERENTE } from '../utils/config'

export default function ManagerLogin({ onEntrar, onVoltar }) {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (senha === SENHA_GERENTE) {
      onEntrar()
      return
    }
    setErro(true)
    setSenha('')
  }

  return (
    <section className="mx-auto max-w-sm rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h2 className="text-center text-lg font-semibold text-slate-800">
        Acesso restrito
      </h2>
      <p className="mt-1 text-center text-sm text-slate-500">
        Digite a senha do gerente para continuar.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <input
          type="password"
          value={senha}
          onChange={(e) => {
            setSenha(e.target.value)
            setErro(false)
          }}
          placeholder="Senha"
          autoFocus
          className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
            erro
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-emerald-500 focus:ring-emerald-200'
          }`}
        />
        {erro && (
          <p className="text-center text-sm text-red-600">Senha incorreta.</p>
        )}
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Entrar
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-slate-400">
        Senha padrão para estudos: <code>1234</code>
      </p>
      {onVoltar && (
        <button
          type="button"
          onClick={onVoltar}
          className="mt-2 w-full text-center text-xs font-medium text-slate-400 hover:text-slate-600"
        >
          Voltar
        </button>
      )}
    </section>
  )
}
