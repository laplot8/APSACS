// scripts/build-pdf.mjs - Generate professional PDF from docs/FINAL_PROJECT_DOCUMENTATION.md
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const mdPath = path.join(rootDir, 'docs', 'FINAL_PROJECT_DOCUMENTATION.md');
const pdfPath = path.join(rootDir, 'APSACS_FINAL_PROJECT_DOCUMENTATION.pdf');
const tempHtmlPath = path.join(rootDir, 'scratch_docs_render.html');

console.log('Reading Markdown documentation...');
const mdContent = fs.readFileSync(mdPath, 'utf-8');

// Basic Markdown to HTML converter
function parseMarkdown(md) {
  let html = md;

  // Escape HTML tags inside code blocks first
  const codeBlocks = [];
  html = html.replace(/```([\s\S]*?)```/g, (match, p1) => {
    const id = `___CODEBLOCK_${codeBlocks.length}___`;
    const lines = p1.trim().split('\n');
    const lang = lines[0].match(/^[a-z0-9]+$/i) ? lines[0] : '';
    const code = lang ? lines.slice(1).join('\n') : lines.join('\n');
    const escapedCode = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    codeBlocks.push(`<pre><code class="language-${lang}">${escapedCode}</code></pre>`);
    return id;
  });

  // Inline code
  const inlineCodes = [];
  html = html.replace(/`([^`]+)`/g, (match, p1) => {
    const id = `___INLINECODE_${inlineCodes.length}___`;
    const escaped = p1.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    inlineCodes.push(`<code>${escaped}</code>`);
    return id;
  });

  // Headers
  html = html.replace(/^# (.*$)/gim, '<h1 class="page-title">$1</h1>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');

  // Bold & Italic
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Horizontal Rule
  html = html.replace(/^---$/gim, '<hr>');

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // Tables
  html = html.replace(/^\|(.+)\|$/gim, (match) => {
    return match;
  });

  const lines = html.split('\n');
  let inTable = false;
  let tableHtml = '';
  let inList = false;
  let listHtml = '';
  const processedLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Table processing
    if (line.startsWith('|') && line.endsWith('|')) {
      if (!inTable) {
        inTable = true;
        tableHtml = '<div class="table-container"><table>';
      }
      
      // Check if separator line (| --- | --- |)
      if (line.includes('---')) {
        continue;
      }

      const cells = line.split('|').slice(1, -1).map(c => c.trim());
      const isHeader = !tableHtml.includes('<tbody>') && !tableHtml.includes('<tr>');

      if (isHeader) {
        tableHtml += 'thead><tr>' + cells.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
      } else {
        tableHtml += '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>';
      }
      continue;
    } else if (inTable) {
      inTable = false;
      tableHtml += '</tbody></table></div>';
      processedLines.push(tableHtml);
      tableHtml = '';
    }

    // List processing
    if (line.match(/^[-*]\s+(.*)/)) {
      const content = line.replace(/^[-*]\s+/, '');
      if (!inList) {
        inList = true;
        listHtml = '<ul>';
      }
      listHtml += `<li>${content}</li>`;
      continue;
    } else if (line.match(/^\d+\.\s+(.*)/)) {
      const content = line.replace(/^\d+\.\s+/, '');
      if (!inList) {
        inList = true;
        listHtml = '<ol>';
      }
      listHtml += `<li>${content}</li>`;
      continue;
    } else if (inList) {
      inList = false;
      listHtml += listHtml.startsWith('<ul') ? '</ul>' : '</ol>';
      processedLines.push(listHtml);
      listHtml = '';
    }

    // Paragraph processing
    if (line && !line.startsWith('<h') && !line.startsWith('<pre') && !line.startsWith('<hr')) {
      processedLines.push(`<p>${line}</p>`);
    } else {
      processedLines.push(line);
    }
  }

  if (inTable) {
    tableHtml += '</tbody></table></div>';
    processedLines.push(tableHtml);
  }
  if (inList) {
    listHtml += listHtml.startsWith('<ul') ? '</ul>' : '</ol>';
    processedLines.push(listHtml);
  }

  let finalHtml = processedLines.join('\n');

  // Restore code blocks and inline code
  codeBlocks.forEach((code, idx) => {
    finalHtml = finalHtml.replace(`___CODEBLOCK_${idx}___`, code);
  });
  inlineCodes.forEach((code, idx) => {
    finalHtml = finalHtml.replace(`___INLINECODE_${idx}___`, code);
  });

  return finalHtml;
}

const bodyHtml = parseMarkdown(mdContent);

const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>APS&C Garrison Academy Kharian — Final Project Documentation</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
      @bottom-right {
        content: counter(page);
      }
    }
    
    * {
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 10.5pt;
      line-height: 1.55;
      color: #1e293b;
      background: #ffffff;
      padding: 0;
      margin: 0;
    }

    .header-banner {
      border-bottom: 3px solid #1e3a8a;
      padding-bottom: 12px;
      margin-bottom: 24px;
    }

    h1.page-title {
      font-size: 22pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 6px 0;
      letter-spacing: -0.5px;
    }

    h2 {
      font-size: 14pt;
      font-weight: 700;
      color: #1e3a8a;
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 4px;
      margin-top: 22px;
      margin-bottom: 10px;
      page-break-after: avoid;
    }

    h3 {
      font-size: 11.5pt;
      font-weight: 600;
      color: #334155;
      margin-top: 14px;
      margin-bottom: 6px;
      page-break-after: avoid;
    }

    p {
      margin-top: 0;
      margin-bottom: 10px;
      color: #334155;
    }

    ul, ol {
      margin-top: 0;
      margin-bottom: 12px;
      padding-left: 20px;
    }

    li {
      margin-bottom: 4px;
    }

    a {
      color: #2563eb;
      text-decoration: none;
    }

    code {
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace;
      font-size: 9pt;
      background: #f1f5f9;
      color: #0f172a;
      padding: 2px 5px;
      border-radius: 4px;
      border: 1px solid #e2e8f0;
    }

    pre {
      background: #0f172a;
      color: #f8fafc;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      font-size: 8.5pt;
      line-height: 1.45;
      margin-top: 8px;
      margin-bottom: 14px;
      page-break-inside: avoid;
    }

    pre code {
      background: transparent;
      color: inherit;
      padding: 0;
      border: none;
    }

    .table-container {
      margin-top: 10px;
      margin-bottom: 14px;
      page-break-inside: avoid;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.5pt;
    }

    th {
      background: #1e3a8a;
      color: #ffffff;
      font-weight: 600;
      text-align: left;
      padding: 8px 10px;
      border: 1px solid #1e3a8a;
    }

    td {
      padding: 7px 10px;
      border: 1px solid #cbd5e1;
      color: #334155;
    }

    tr:nth-child(even) td {
      background: #f8fafc;
    }

    hr {
      border: 0;
      height: 1px;
      background: #e2e8f0;
      margin: 20px 0;
    }

    .footer-note {
      margin-top: 30px;
      font-size: 8.5pt;
      color: #64748b;
      text-align: center;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
    }
  </style>
</head>
<body>
  <div class="header-banner">
    ${bodyHtml}
  </div>
  <div class="footer-note">
    APS&C Garrison Academy Kharian — Official Final Project Documentation — Confidential / Internal Distribution
  </div>
</body>
</html>`;

fs.writeFileSync(tempHtmlPath, fullHtml, 'utf-8');
console.log('HTML rendering scratch file created:', tempHtmlPath);

// Locate Chrome or Edge browser executable
const browserPaths = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];

let selectedBrowser = browserPaths.find(p => fs.existsSync(p));

if (!selectedBrowser) {
  console.error('ERROR: Neither Chrome nor Edge executable found!');
  process.exit(1);
}

console.log(`Using browser for PDF generation: ${selectedBrowser}`);

const htmlFileUrl = `file:///${tempHtmlPath.replace(/\\/g, '/')}`;

try {
  const command = `& "${selectedBrowser}" --headless --disable-gpu --print-to-pdf="${pdfPath}" "${htmlFileUrl}"`;
  console.log('Executing headless PDF export command...');
  execSync(command, { shell: 'powershell.exe' });

  if (fs.existsSync(pdfPath)) {
    const stats = fs.statSync(pdfPath);
    console.log(`✅ PDF GENERATED SUCCESSFULLY: ${pdfPath}`);
    console.log(`PDF File Size: ${stats.size} bytes`);
  } else {
    console.error('❌ PDF file was not created!');
    process.exit(1);
  }
} catch (err) {
  console.error('❌ Error executing PDF generation:', err);
  process.exit(1);
} finally {
  if (fs.existsSync(tempHtmlPath)) {
    fs.unlinkSync(tempHtmlPath);
  }
}
