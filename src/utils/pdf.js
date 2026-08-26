const DIAS_ABR = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export function imprimirGradePdf(grade, titulo) {
  const cabecalhoDias = grade.colunas
    .map(
      (c) =>
        `<th class="${c.diaSemana === 0 ? 'dom' : ''}">${c.dia}<small>${
          DIAS_ABR[c.diaSemana]
        }</small></th>`
    )
    .join('')

  const corpo = grade.linhas
    .map((l) => {
      const celulas = l.marcacoes
        .map((m, i) => {
          const classes = [
            m ? 'x' : '',
            grade.colunas[i].diaSemana === 0 ? 'dom' : '',
          ]
            .filter(Boolean)
            .join(' ')
          return `<td class="${classes}">${m || ''}</td>`
        })
        .join('')
      return `<tr><td class="nome">${l.nome}</td>${celulas}</tr>`
    })
    .join('')

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${titulo}</title>
<style>
  @page { size: A4 landscape; margin: 10mm; }
  body { font-family: Arial, sans-serif; margin: 0; }
  h3 { margin: 0 0 8px; font-size: 14px; }
  table { border-collapse: collapse; width: 100%; font-size: 9px; }
  th, td { border: 1px solid #94a3b8; padding: 2px 3px; text-align: center; }
  th { background: #f1f5f9; }
  th small { display: block; font-weight: normal; color: #64748b; }
  td.nome, th.nome { text-align: left; white-space: nowrap; min-width: 110px; }
  td.x { font-weight: bold; color: #047857; }
  td.dom { background: #f8fafc; }
  tr { page-break-inside: avoid; }
</style>
</head>
<body>
<h3>${titulo}</h3>
<table>
<thead><tr><th class="nome">Funcionário</th>${cabecalhoDias}</tr></thead>
<tbody>${corpo}</tbody>
</table>
</body>
</html>`

  const janela = window.open('', '_blank', 'width=1200,height=800')
  if (!janela) {
    window.alert(
      'O navegador bloqueou a janela de impressão. Permita pop-ups para gerar o PDF.'
    )
    return
  }
  janela.document.write(html)
  janela.document.close()
  janela.focus()
  janela.print()
}
