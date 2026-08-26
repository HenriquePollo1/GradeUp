const ESTILOS = {
  pendente: 'bg-amber-100 text-amber-800',
  aprovada: 'bg-emerald-100 text-emerald-700',
  recusada: 'bg-red-100 text-red-700',
  cancelada: 'bg-slate-100 text-slate-600',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
        ESTILOS[status] ?? ESTILOS.cancelada
      }`}
    >
      {status}
    </span>
  )
}
