import { nomeDiaSemana, formatarData } from './escala'

const DIAS_ABR = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export function escalaParaCsv(escala) {
  const cabecalho = 'Funcionário;Sexo;Folga semanal;Domingos de folga'
  const linhas = escala.linhas.map(
    (l) =>
      `${l.nome};${l.genero === 'mulher' ? 'Mulher' : 'Homem'};${nomeDiaSemana(
        l.diaSemana
      )};${l.domingos.map(formatarData).join(', ') || '-'}`
  )
  return `\uFEFF${[cabecalho, ...linhas].join('\n')}`
}

export function gradeParaCsv(grade) {
  const cabecalhoColunas = grade.colunas.map(
    (c) => `${String(c.dia).padStart(2, '0')}-${DIAS_ABR[c.diaSemana]}`
  )
  const linhas = grade.linhas.map((l) =>
    [l.nome, ...l.marcacoes].join(';')
  )
  return `\uFEFF${['Funcionário;' + cabecalhoColunas.join(';'), ...linhas].join(
    '\n'
  )}`
}

export function baixarCsv(conteudo, nomeArquivo) {
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = nomeArquivo
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
