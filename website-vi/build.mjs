// Dựng website tĩnh từ translations/vi-moi vào website-vi/dist
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.dirname(HERE);
const SRC = path.join(REPO, 'translations/vi-moi');
const OUT = path.join(HERE, 'dist');
const CACHE = path.join(HERE, '.cache');
const SHA = execSync('git merge-base HEAD origin/main', { cwd: REPO }).toString().trim();
const GH = 'https://github.com/microsoft/mcp-for-beginners';
// Tài liệu nội bộ của repo: không đưa lên site, liên kết tới chúng trỏ về GitHub.
const SKIP = /^(\.github\/|working\/|AGENTS\.md|AUDIT_REPORT\.md|REMEDIATION_REPORT\.md)/;
const warnings = [];

const posix = p => p.split(path.sep).join('/');
const nat = new Intl.Collator('en', { numeric: true }).compare;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const strip = h => unesc(h.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

// ---------- Markdown ----------
const md = new MarkdownIt({
  html: true, linkify: true,
  highlight(code, lang) {
    const l = { dotenv: 'ini', jsonc: 'json', toml: 'ini', cmd: 'dos', kusto: '' }[lang] ?? lang;
    return l && hljs.getLanguage(l) ? hljs.highlight(code, { language: l }).value : esc(code);
  },
});
md.linkify.set({ fuzzyLink: false, fuzzyEmail: false });
md.renderer.rules.fence = (toks, i, opts) => {
  const lang = toks[i].info.trim().split(/\s+/)[0].toLowerCase();
  if (lang === 'mermaid') return `<div class="diagram"><pre class="mermaid">${esc(toks[i].content)}</pre></div>\n`;
  return `<div class="code"><div class="code-bar"><span>${esc(lang || 'text')}</span><button type="button" class="copy">Chép</button></div><pre><code>${opts.highlight(toks[i].content, lang)}</code></pre></div>\n`;
};
md.renderer.rules.table_open = () => '<div class="table"><table>\n';
md.renderer.rules.table_close = () => '</table></div>\n';

const ALERT = { NOTE: 'Ghi chú', TIP: 'Mẹo', IMPORTANT: 'Quan trọng', WARNING: 'Cảnh báo', CAUTION: 'Thận trọng' };
const alerts = h => h.replace(/<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(<\/p>\s*)?/g,
  (_, k, end) => `<blockquote class="alert ${k.toLowerCase()}"><p class="alert-title">${ALERT[k]}</p>${end ? '' : '<p>'}`);
const slug = s => s.toLowerCase().trim().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

function headingIds(html) {
  const seen = {}, heads = [];
  html = html.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (_, l, inner) => {
    const text = strip(inner), base = slug(text) || 'muc';
    const id = base in seen ? `${base}-${++seen[base]}` : (seen[base] = 0, base);
    heads.push({ level: +l, id, text });
    return `<h${l} id="${esc(id)}">${inner}<a class="anchor" href="#${esc(id)}" aria-label="Liên kết tới mục này">#</a></h${l}>`;
  });
  return { html, heads };
}

// ---------- Đọc trang ----------
const outName = rel => rel.replace(/README\.md$/, 'index.html').replace(/\.(md|ipynb)$/, '.html');
const pages = new Map();
for (const f of walk(SRC)) {
  const rel = posix(path.relative(SRC, f));
  if (!/\.(md|ipynb)$/.test(rel) || SKIP.test(rel)) continue;
  let text = fs.readFileSync(f, 'utf8');
  if (rel.endsWith('.ipynb')) {
    text = JSON.parse(text).cells.map(c => {
      const s = [].concat(c.source).join('');
      return c.cell_type === 'markdown' ? s : '````python\n' + s + '\n````';
    }).join('\n\n');
  }
  text = text.replace(/^\uFEFF/, '').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const { html, heads } = headingIds(alerts(md.render(text)));
  const h1 = heads.find(h => h.level === 1) || heads[0];
  const p = { rel, out: outName(rel), html, heads, title: h1?.text || rel, links: [], kids: [] };
  // Neo tiếng Anh cũ: ghép theo vị trí tiêu đề khi hai bản có cùng cấu trúc.
  const en = path.join(REPO, rel);
  if (rel.endsWith('.md') && fs.existsSync(en)) {
    const eh = headingIds(md.render(fs.readFileSync(en, 'utf8'))).heads;
    if (eh.length === heads.length && eh.every((h, i) => h.level === heads[i].level)) p.enMap = new Map(eh.map((h, i) => [h.id, heads[i].id]));
  }
  p.ids = new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map(m => unesc(m[1])));
  pages.set(rel, p);
}

// ---------- Ảnh ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets/img'), { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });
const images = new Map();
const hash = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
const REMOTE_KEEP = /img\.shields\.io|dcbadge|mcptoplist/; // huy hiệu động
function image(key, load) {
  if (!images.has(key)) images.set(key, (async () => {
    const buf = await load();
    const base = decodeURIComponent(path.basename(key.split('?')[0])).replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-');
    const name = `${base}.${hash(buf)}.webp`;
    const { data, info } = await sharp(buf).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
    fs.writeFileSync(path.join(OUT, 'assets/img', name), data);
    return { path: 'assets/img/' + name, w: info.width, h: info.height };
  })());
  return images.get(key);
}
const remote = url => image(url, async () => {
  const c = path.join(CACHE, hash(url));
  if (!fs.existsSync(c)) {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    fs.writeFileSync(c, Buffer.from(await r.arrayBuffer()));
  }
  return fs.readFileSync(c);
});
const local = f => image(f, async () => fs.readFileSync(f));

// ---------- Liên kết ----------
const relTo = (p, target) => posix(path.relative(path.dirname(p.out), target)) || path.basename(target);
const isImg = f => /\.(png|jpe?g|gif|webp)$/i.test(f);
async function rewrite(p, tag, attr, raw) {
  const url = unesc(raw);
  if (tag === 'img' && /^https?:/.test(url)) {
    if (REMOTE_KEEP.test(url)) return { url };
    const im = await remote(url); return { url: relTo(p, im.path), im };
  }
  if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return { url, ext: true };
  let [file, frag] = url.split('#');
  try { file = decodeURIComponent(file); frag = frag && decodeURIComponent(frag); } catch {}
  file = file.split('?')[0];
  const anchor = q => {
    if (!frag) return '';
    if (q.ids.has(frag)) return '#' + encodeURIComponent(frag);
    const m = q.enMap?.get(frag);
    if (m) return '#' + encodeURIComponent(m);
    warnings.push(`neo không có: ${p.rel} -> ${url}`); return '';
  };
  if (!file) return { url: anchor(p) || '#' };
  const abs = path.resolve(path.dirname(path.join(SRC, p.rel)), file);
  const inSrc = abs === SRC || abs.startsWith(SRC + path.sep);
  let r = posix(path.relative(inSrc ? SRC : REPO, abs));
  const hit = pages.get(r) || pages.get(path.posix.join(r, 'README.md'));
  if (hit) { p.links.push(hit.rel); return { url: relTo(p, hit.out) + anchor(hit) }; }
  const real = path.join(REPO, r);
  if (!fs.existsSync(real) || r.startsWith('..')) { warnings.push(`đích không có: ${p.rel} -> ${url}`); return { url: GH, ext: true }; }
  if (isImg(real)) { const im = await local(real); return { url: relTo(p, im.path), im: tag === 'img' ? im : null }; }
  const kind = fs.statSync(real).isDirectory() ? 'tree' : 'blob';
  return { url: `${GH}/${kind}/${SHA}/${r.split('/').map(encodeURIComponent).join('/')}${frag ? '#' + frag : ''}`, ext: true };
}
await Promise.all([...pages.values()].map(async p => {
  const re = /<(a|img)\b([^>]*?)\s(href|src)="([^"]*)"([^>]*)>/g;
  const found = await Promise.all([...p.html.matchAll(re)].map(m => rewrite(p, m[1], m[3], m[4])));
  let i = 0;
  p.html = p.html.replace(re, (_, tag, a, attr, _u, b) => {
    const r = found[i++];
    let x = r.im ? ` width="${r.im.w}" height="${r.im.h}"` : '';
    if (r.im) { a = a.replace(/\s(width|height)="[^"]*"/g, ''); b = b.replace(/\s(width|height)="[^"]*"/g, ''); }
    if (tag === 'img') x += ' loading="lazy"';
    if (r.ext) x += ' target="_blank" rel="noopener"';
    return `<${tag}${a} ${attr}="${esc(r.url)}"${x}${b}>`;
  });
}));

// ---------- Mục lục: cha là README gần nhất ở thư mục trên ----------
const root = pages.get('README.md');
for (const p of pages.values()) {
  if (p === root) continue;
  let d = path.posix.dirname(p.rel);
  if (p.rel.endsWith('README.md')) d = path.posix.dirname(d);
  while (d !== '.' && !pages.has(d + '/README.md')) d = path.posix.dirname(d);
  p.parent = pages.get(d === '.' ? 'README.md' : d + '/README.md');
  p.parent.kids.push(p);
}
const isModule = p => /^\d\d-/.test(p.rel);
for (const p of pages.values()) {
  const pos = k => { const i = p.links.indexOf(k.rel); return i < 0 ? 1e9 : i; };
  p.kids.sort((a, b) => p === root
    ? (isModule(b) - isModule(a)) || nat(a.rel, b.rel)
    : /^\d\d/.test(a.rel.split('/').at(-2) || '') && /^\d\d/.test(b.rel.split('/').at(-2) || '') ? nat(a.rel, b.rel) : pos(a) - pos(b) || nat(a.rel, b.rel));
}
const flat = [], depth = new Map();
(function visit(p, d) { flat.push(p); depth.set(p, d); p.kids.forEach(k => visit(k, d + 1)); })(root, 0);
const main = flat.filter(p => depth.get(p) <= 2 && (p === root || isModule(p)));
const node = p => [p.title, p.out, ...(p.kids.length ? [p.kids.map(node)] : [])];
fs.writeFileSync(path.join(OUT, 'assets/nav.js'), 'window.NAV=' + JSON.stringify([[root.title, root.out], ...root.kids.map(node)]));

// ---------- Tìm kiếm ----------
const idx = [];
for (const p of flat) {
  const parts = p.html.split(/(?=<h[1-4] id=")/);
  for (const s of parts) {
    const h = s.match(/^<h[1-4] id="([^"]+)">([\s\S]*?)<a class="anchor"/);
    const body = strip(s.replace(/^<h[1-4][\s\S]*?<\/h[1-4]>/, '').replace(/<pre class="mermaid">[\s\S]*?<\/pre>/g, '').replace(/<button[\s\S]*?<\/button>/g, '').replace(/<\/(p|li|td|th|div|h\d)>/g, ' '));
    if (h || body) idx.push([p.out + (h ? '#' + encodeURIComponent(unesc(h[1])) : ''), p.title, h ? strip(h[2]) : '', body]);
  }
}
fs.writeFileSync(path.join(OUT, 'assets/search.js'), 'window.SEARCH=' + JSON.stringify(idx));

// ---------- Ghi trang ----------
const ver = hash(fs.readFileSync(path.join(HERE, 'theme/style.css')) + fs.readFileSync(path.join(HERE, 'theme/app.js')) + JSON.stringify(idx));
for (const p of flat) {
  const up = '../'.repeat(p.out.split('/').length - 1);
  const crumbs = []; for (let q = p.parent; q; q = q.parent) crumbs.unshift(q);
  const list = main.includes(p) ? main : flat, i = list.indexOf(p);
  const link = (q, c, t) => q ? `<a class="${c}" href="${esc(relTo(p, q.out))}"><small>${t}</small>${esc(q.title)}</a>` : '<span></span>';
  const toc = p.heads.filter(h => h.level === 2 || h.level === 3);
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p === root ? p.title : p.title + ' | MCP tiếng Việt')}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230b6b5c'/%3E%3Cpath d='M8 22V10l8 8 8-8v12' fill='none' stroke='white' stroke-width='3'/%3E%3C/svg%3E">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="${up}assets/style.css?v=${ver}">
</head>
<body data-root="${up}" data-page="${esc(p.out)}">
<a class="skip" href="#noi-dung">Tới nội dung</a>
<header class="top">
<button type="button" id="menu" aria-label="Mở mục lục" aria-expanded="false">☰</button>
<a class="brand" href="${up}index.html">MCP tiếng Việt</a>
<div class="search"><input id="q" type="search" placeholder="Tìm trong tài liệu (phím /)" aria-label="Tìm trong tài liệu" autocomplete="off"><div id="results" hidden></div></div>
<button type="button" id="theme" aria-label="Đổi giao diện sáng hoặc tối">◐</button>
</header>
<div class="layout">
<nav id="nav" aria-label="Mục lục"></nav>
<main id="noi-dung">
${crumbs.length ? `<p class="crumbs">${crumbs.map(q => `<a href="${esc(relTo(p, q.out))}">${esc(q === root ? 'Trang chủ' : q.title)}</a>`).join(' / ')}</p>` : ''}
<article>
${p.html}
</article>
<div class="pager">${link(list[i - 1], 'prev', 'Bài trước')}${link(list[i + 1], 'next', 'Bài tiếp theo')}</div>
<footer>Bản dịch tiếng Việt không chính thức của <a href="${GH}" target="_blank" rel="noopener">microsoft/mcp-for-beginners</a>, phát hành theo <a href="${up}LICENSE.txt">giấy phép MIT</a>.</footer>
</main>
<aside class="toc">${toc.length > 1 ? `<p>Trong bài này</p>${toc.map(h => `<a class="l${h.level}" href="#${encodeURIComponent(h.id)}">${esc(h.text)}</a>`).join('')}` : ''}</aside>
</div>
<script src="${up}assets/nav.js?v=${ver}"></script>
${p.html.includes('class="mermaid"') ? `<script src="${up}assets/mermaid.min.js"></script>` : ''}
<script src="${up}assets/app.js?v=${ver}"></script>
</body>
</html>`;
  const f = path.join(OUT, p.out);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}
for (const f of ['style.css', 'app.js']) fs.copyFileSync(path.join(HERE, 'theme', f), path.join(OUT, 'assets', f));
fs.copyFileSync(path.join(HERE, 'node_modules/mermaid/dist/mermaid.min.js'), path.join(OUT, 'assets/mermaid.min.js'));
fs.copyFileSync(path.join(REPO, 'LICENSE'), path.join(OUT, 'LICENSE.txt'));
[...new Set(warnings)].forEach(w => console.log('CẢNH BÁO', w));
console.log(`${flat.length}/${pages.size} trang, ${images.size} ảnh, ${warnings.length} cảnh báo -> ${OUT}`);
