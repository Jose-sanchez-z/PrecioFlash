import { money, minimum, categories } from '../domain/products.js'
import { deliver } from './files.js'
export async function studyPdf(title, products, answers) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  let y
  function page() {
    if (y) doc.addPage()
    doc.setFont('helvetica', 'bold').setFontSize(20).text(title, 40, 50)
    doc
      .setFontSize(11)
      .text('PrecioFlash  /  ' + doc.getNumberOfPages(), 572, 50, {
        align: 'right',
      })
    doc
      .setFontSize(12)
      .text('Producto', 40, 82)
      .text('Precio', 342, 82)
      .text('Mínimo', 460, 82)
    y = 96
  }
  function heading(category) {
    doc.setFillColor(255, 226, 160).rect(40, y, 532, 24, 'F')
    doc
      .setFont('helvetica', 'bold')
      .setFontSize(12)
      .text(doc.splitTextToSize(category, 506)[0], 48, y + 16)
    y += 30
  }
  page()
  for (const category of categories(products).sort((a, b) =>
    a.localeCompare(b, 'es'),
  )) {
    let first = true
    for (const p of products
      .filter((p) => p.category === category)
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))) {
      doc.setFont('helvetica', 'normal').setFontSize(12)
      const lines = doc
        .splitTextToSize(
          [p.name, p.code, p.description].filter(Boolean).join(' · '),
          280,
        )
        .slice(0, 9)
      const height = Math.max(40, lines.length * 15 + 15)
      if (y + height + (first ? 30 : 0) > 750) {
        page()
        first = true
      }
      if (first) {
        heading(category)
        first = false
      }
      doc
        .setFont('helvetica', 'normal')
        .setFontSize(12)
        .text(lines, 40, y + 18)
      if (answers)
        doc
          .setFontSize(11)
          .text(money(p.price), 342, y + 18)
          .text(minimum(p), 460, y + 18)
      else {
        doc.rect(342, y + 1, 102, 26)
        doc.rect(460, y + 1, 110, 26)
      }
      y += height
      doc.setDrawColor(180).line(40, y - 4, 572, y - 4)
    }
  }
  await deliver(title + '.pdf', doc.output('blob'))
}
