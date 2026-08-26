const NOMES_DIAS = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
]

function pad(n) {
  return String(n).padStart(2, '0')
}

export function paraIso(ano, mes, dia) {
  return `${ano}-${pad(mes + 1)}-${pad(dia)}`
}

function diasNoMes(ano, mes) {
  return new Date(ano, mes + 1, 0).getDate()
}

export function nomeDiaSemana(dia) {
  return NOMES_DIAS[dia]
}

export function formatarData(iso) {
  if (!iso) return '-'
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

function ocorrenciasDe(ano, mes, diaSemanaAlvo) {
  return diasDoMes(ano, mes)
    .filter((d) => d.diaSemana === diaSemanaAlvo)
    .map((d) => d.iso)
}

export function diasDoMes(ano, mes) {
  const total = diasNoMes(ano, mes)
  return Array.from({ length: total }, (_, i) => ({
    dia: i + 1,
    diaSemana: new Date(ano, mes, i + 1).getDay(),
    iso: paraIso(ano, mes, i + 1),
  }))
}

export function montarGrade(escala, ano, mes, folgasExternas = []) {
  const colunas = diasDoMes(ano, mes)
  const linhas = escala.linhas.map((l) => ({
    funcionarioId: l.funcionarioId,
    nome: l.nome,
    genero: l.genero,
    diaSemana: l.diaSemana,
    domingos: l.domingos,
    extras: l.extras ?? [],
    marcacoes: colunas.map(
      (c) =>
        (c.diaSemana === l.diaSemana ||
          l.domingos.includes(c.iso) ||
          l.extras.includes(c.iso) ||
          folgasExternas.some(
            (f) =>
              f.funcionarioId === l.funcionarioId &&
              f.dataInicio <= c.iso &&
              f.dataFim >= c.iso
          )
          ? 'X'
          : '')
    ),
  }))
  return { colunas, linhas }
}

function novaFolga(funcionarioId, data, escalaId) {
  return {
    id: crypto.randomUUID(),
    funcionarioId,
    tipo: 'folga',
    dataInicio: data,
    dataFim: data,
    escalaId,
  }
}

export function gerarEscala(employees, ano, mes, personalizacoes = []) {
  const escalaId = crypto.randomUUID()
  const domingos = ocorrenciasDe(ano, mes, 0)
  const domingosPares = domingos.filter((_, i) => i % 2 === 0)
  const domingosImpares = domingos.filter((_, i) => i % 2 === 1)

  const porFuncionario = new Map(
    personalizacoes.map((p) => [p.funcionarioId, p])
  )

  const prefixoMes = `${ano}-${String(mes + 1).padStart(2, '0')}-`

  const linhas = employees.map((emp) => ({
    funcionarioId: emp.id,
    nome: emp.nome,
    genero: emp.genero === 'mulher' ? 'mulher' : 'homem',
    preferencias: (emp.preferencias ?? []).filter((p) => p >= 1 && p <= 5),
    diaSemana: null,
    domingos: [],
    extras: [],
    diaFixado: false,
  }))

  for (const linha of linhas) {
    const p = porFuncionario.get(linha.funcionarioId)
    if (p?.datas?.length > 0) {
      linha.extras = [...new Set(p.datas)].filter((d) =>
        d.startsWith(prefixoMes)
      )
    }
  }

  const contagemSemanal = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }

  for (const linha of linhas) {
    const fixo = porFuncionario.get(linha.funcionarioId)?.diaSemanaFixo
    if (fixo >= 1 && fixo <= 5) {
      linha.diaSemana = fixo
      linha.diaFixado = true
      contagemSemanal[fixo] += 1
    }
  }

  for (const linha of linhas) {
    if (linha.diaSemana == null && linha.preferencias.length > 0) {
      const escolhido = linha.preferencias.reduce((melhor, dia) =>
        contagemSemanal[dia] < contagemSemanal[melhor] ? dia : melhor
      )
      linha.diaSemana = escolhido
      contagemSemanal[escolhido] += 1
    }
  }

  for (const linha of linhas) {
    if (linha.diaSemana == null) {
      const escolhido = [1, 2, 3, 4, 5].reduce((melhor, dia) =>
        contagemSemanal[dia] < contagemSemanal[melhor] ? dia : melhor
      )
      linha.diaSemana = escolhido
      contagemSemanal[escolhido] += 1
    }
  }

  const homens = linhas.filter((l) => l.genero === 'homem')
  const mulheres = linhas.filter((l) => l.genero === 'mulher')

  homens.forEach((linha, i) => {
    if (domingos.length > 0) {
      linha.domingos.push(domingos[i % domingos.length])
    }
  })

  mulheres.forEach((linha, i) => {
    const lista = i % 2 === 0 ? domingosPares : domingosImpares
    linha.domingos.push(...lista)
  })

  const contagemPorDia = {}
  for (const linha of linhas) {
    contagemPorDia[linha.diaSemana] = (contagemPorDia[linha.diaSemana] ?? 0) + 1
  }

  const aAjustar = linhas.filter(
    (linha) =>
      !linha.diaFixado && linha.domingos.length > 0 && linha.diaSemana === 1
  )
  contagemPorDia[1] -= aAjustar.length
  for (const linha of aAjustar) {
    const alvo = [2, 3, 4, 5].reduce((melhor, dia) =>
      (contagemPorDia[dia] ?? 0) < (contagemPorDia[melhor] ?? 0) ? dia : melhor
    )
    linha.diaSemana = alvo
    contagemPorDia[alvo] += 1
  }

  const folgas = []
  for (const linha of linhas) {
    const datas = new Set([
      ...ocorrenciasDe(ano, mes, linha.diaSemana),
      ...linha.domingos,
      ...linha.extras,
    ])
    for (const data of datas) {
      folgas.push(novaFolga(linha.funcionarioId, data, escalaId))
    }
  }

  return { escalaId, linhas, folgas }
}
