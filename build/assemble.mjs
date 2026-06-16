import fs from 'node:fs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap';

// 1) fetch Google Fonts CSS, keep only basic-latin @font-face blocks, inline woff2 as base64
const css = await (await fetch(FONT_URL, { headers: { 'User-Agent': UA } })).text();
const blocks = css.split('@font-face').slice(1).map(b => '@font-face' + b.slice(0, b.indexOf('}') + 1));
let fontCss = '';
let count = 0;
for (const b of blocks) {
  if (!/unicode-range:[^;]*U\+0000-00FF/i.test(b)) continue; // basic latin only
  const fam = (b.match(/font-family:\s*'([^']+)'/) || [])[1];
  const wght = (b.match(/font-weight:\s*(\d+)/) || [])[1] || '400';
  const style = (b.match(/font-style:\s*(\w+)/) || [])[1] || 'normal';
  const url = (b.match(/url\(([^)]+\.woff2)\)/) || [])[1];
  if (!fam || !url) continue;
  const buf = Buffer.from(await (await fetch(url, { headers: { 'User-Agent': UA } })).arrayBuffer());
  fontCss += `@font-face{font-family:'${fam}';font-style:${style};font-weight:${wght};font-display:swap;src:url(data:font/woff2;base64,${buf.toString('base64')}) format('woff2')}`;
  count++;
}
console.log('embedded font faces:', count, 'bytes:', fontCss.length);

const tw = fs.readFileSync('out.css', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');

// 2) operate ONLY on <head> so we never touch the report-generator JS in <body>
const headEnd = html.indexOf('</head>');
let head = html.slice(0, headEnd);
const body = html.slice(headEnd);

head = head.replace(/\s*<link rel="preconnect"[^>]*>/g, '');
head = head.replace(/\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g, '');
head = head.replace(/\s*<script src="https:\/\/cdn\.tailwindcss\.com"><\/script>/g, '');
const cfgIdx = head.indexOf('tailwind.config = {');
if (cfgIdx !== -1) {
  const open = head.lastIndexOf('<script>', cfgIdx);
  const close = head.indexOf('</script>', cfgIdx) + '</script>'.length;
  head = head.slice(0, open) + head.slice(close);
}
const vendor = `<style id="parah-vendor">${fontCss}\n${tw}</style>\n`;
const sIdx = head.indexOf('<style');
head = head.slice(0, sIdx) + vendor + head.slice(sIdx);

html = head + body;
fs.writeFileSync('final.html', html);

console.log('head cdn refs:', (head.match(/cdn\.tailwindcss\.com/g) || []).length);
console.log('head googleapis refs:', (head.match(/fonts\.googleapis\.com/g) || []).length);
console.log('body googleapis refs (report fallback, ok):', (body.match(/fonts\.googleapis\.com/g) || []).length);
console.log('final.html bytes:', html.length);
