import jsPDF from 'jspdf'
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'

/**
 * Export document as PDF
 */
export const exportAsPDF = (title, htmlContent) => {
  const doc = new jsPDF()
  
  // Add title
  doc.setFontSize(20)
  doc.text(title, 20, 20)
  
  // Add content (simplified HTML to PDF)
  const contentText = htmlContent
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
  
  doc.setFontSize(12)
  const lines = doc.splitTextToSize(contentText, 170)
  doc.text(lines, 20, 40)
  
  // Save the PDF
  doc.save(`${title}.pdf`)
}

/**
 * Export document as DOCX
 */
export const exportAsDOCX = async (title, htmlContent) => {
  // Parse HTML to get text and styling
  const parser = new DOMParser()
  const doc = parser.parseFromString(htmlContent, 'text/html')
  
  const paragraphs = []
  
  // Add title as heading
  paragraphs.push(
    new Paragraph({
      text: title,
      heading: HeadingLevel.HEADING_1,
      thematicBreak: false,
    })
  )
  
  // Parse content
  doc.body.childNodes.forEach(node => {
    if (node.nodeType === 3) { // Text node
      const text = node.textContent.trim()
      if (text) {
        paragraphs.push(new Paragraph(text))
      }
    } else if (node.nodeType === 1) { // Element node
      const tag = node.tagName.toLowerCase()
      const text = node.textContent
      
      if (tag === 'h1') {
        paragraphs.push(new Paragraph({
          text,
          heading: HeadingLevel.HEADING_1,
        }))
      } else if (tag === 'h2') {
        paragraphs.push(new Paragraph({
          text,
          heading: HeadingLevel.HEADING_2,
        }))
      } else if (tag === 'h3') {
        paragraphs.push(new Paragraph({
          text,
          heading: HeadingLevel.HEADING_3,
        }))
      } else if (tag === 'p' || tag === 'li') {
        paragraphs.push(new Paragraph(text))
      }
    }
  })
  
  const docFile = new Document({
    sections: [{
      children: paragraphs,
    }],
  })
  
  const blob = await Packer.toBlob(docFile)
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${title}.docx`
  a.click()
  window.URL.revokeObjectURL(url)
}

/**
 * Export document as plain text
 */
export const exportAsTXT = (title, htmlContent) => {
  const text = `${title}\n${'='.repeat(title.length)}\n\n${htmlContent.replace(/<[^>]*>/g, '')}`
  
  const blob = new Blob([text], { type: 'text/plain' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${title}.txt`
  a.click()
  window.URL.revokeObjectURL(url)
}

/**
 * Export document as HTML
 */
export const exportAsHTML = (title, htmlContent) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      line-height: 1.6;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      color: #333;
    }
    h1, h2, h3 { margin-top: 1.5em; }
    pre { background: #f4f4f4; padding: 10px; overflow-x: auto; }
    blockquote { border-left: 4px solid #2563eb; padding-left: 10px; margin-left: 0; color: #666; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  ${htmlContent}
</body>
</html>`
  
  const blob = new Blob([html], { type: 'text/html' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${title}.html`
  a.click()
  window.URL.revokeObjectURL(url)
}
