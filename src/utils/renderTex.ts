import katex from 'katex';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function math(tex: string, display = false): string | null {
  try {
    return katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: 'ignore' });
  } catch {
    return null;
  }
}

const FN = /^(sin|cos|tan|cot|sec|cosec|log|ln|lim|det|max|min)$/;

// Is this word part of a formula written in plain text, e.g. "e_1+2/e_1" or "="?
function isMathy(w: string) {
  if (/[\^_√]/.test(w)) return true;
  if ((w.match(/[A-Za-z]{3,}/g) ?? []).some((x) => !FN.test(x))) return false;
  return /[0-9=+\-−*/<>×·≤≥≠≈∝→∫∑π²³₀-₉]/.test(w) || FN.test(w) || /^[b-hj-zB-HJ-Z]$/.test(w);
}

function toTex(s: string) {
  const atom = String.raw`(\([^()]*\)|[A-Za-z0-9.πλμθ²³₀-₉]+(?:\^\{[^{}]*\}|_\{[^{}]*\})*)`;
  // Braces after ^ or _ group; any other braces are real set braces
  const stack: boolean[] = [];
  s = s.replace(/[{}]/g, (c, i: number) => {
    if (c === '{') { const group = /[\^_]/.test(s[i - 1] ?? ''); stack.push(group); return group ? c : '\\{'; }
    return stack.pop() ? c : '\\}';
  });
  return s
    .replace(/_([A-Za-z]{2,})/g, '_{\\text{$1}}')
    .replace(/(\d)e([+\-−]?\d+)/g, '$1\\times10^{$2}')
    .replace(/(?:sqrt|√)\s*\(((?:[^()]|\([^()]*\))*)\)/g, '\\sqrt{$1}')
    .replace(/(?:sqrt|√)\s*([A-Za-z0-9]+)/g, '\\sqrt{$1}')
    .replace(/([\^_])\(([^()]*)\)/g, '$1{$2}')
    .replace(/([\^_])([+\-−]?(?:\d+|[A-Za-z](?![A-Za-z])))/g, '$1{$2}')
    .replace(new RegExp(`${atom}/${atom}`, 'g'), (all, a: string, b: string) =>
      /[\d(^_²³₀-₉]/.test(a + b) ? `\\frac{${a.replace(/^\((.*)\)$/, '$1')}}{${b.replace(/^\((.*)\)$/, '$1')}}` : all)
    .replace(/(?<![\\A-Za-z{])(sin|cos|tan|cot|sec|log|ln|lim|det|max|min|pi)(?![A-Za-z])/g, '\\$1 ')
    .replace(/(?<![\\A-Za-z{])(sum|product|cosec)(?![A-Za-z}])/g, '\\text{$1}')
    .replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ').replace(/->/g, '\\to ')
    .replace(/\*/g, '\\cdot ').replace(/%/g, '\\%');
}

// Ordinary sentences: typeset only the formula-like stretches
function prose(text: string): string {
  const parts = text.split(/(\s+)/);
  let out = '';
  let run: string[] = [];
  const flush = () => {
    const trail = run.length && /^\s+$/.test(run[run.length - 1]) ? run.pop()! : '';
    const raw = run.join('');
    const [, lead, body, end] = raw.match(/^(["'“]?)([\s\S]*?)([.,;:?!"'”]*)$/)!;
    const formula = /[=^_√<>≤≥≈∝→×]|\d\/|\/\d|\)\/|sqrt/.test(body);
    const html = formula ? math(toTex(body)) : null;
    out += (html ? esc(lead) + html + esc(end) : esc(raw)) + trail;
    run = [];
  };
  for (const p of parts) {
    if (!p) continue;
    if (/^\s+$/.test(p)) { if (run.length) run.push(p); else out += p; continue; }
    const word = p.replace(/[.,;:?!]+$/, '');
    if (isMathy(word)) { run.push(p); if (word !== p) flush(); }
    else { flush(); out += esc(p); }
  }
  flush();
  return out;
}

// Split at top-level \text{...}; \text inside a formula (M_{\text{eff}}) stays in the formula
function split(tex: string) {
  const segs: { text: boolean; s: string }[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < tex.length; i++) {
    const top = depth === 0 && !/[_^]\s*$/.test(tex.slice(0, i));
    const open = top ? tex.slice(i).match(/^\\text(?:rm)?\{/) : null;
    if (open) {
      let j = i + open[0].length, d = 1;
      for (; j < tex.length && d; j++) d += tex[j] === '{' ? 1 : tex[j] === '}' ? -1 : 0;
      segs.push({ text: false, s: tex.slice(start, i) }, { text: true, s: tex.slice(i + open[0].length, j - 1) });
      start = j; i = j - 1;
    } else if (tex.startsWith('\\begin', i)) { depth++; i += 5; }
    else if (tex.startsWith('\\end', i)) { depth--; i += 3; }
    else if (tex[i] === '\\') i++;
    else if (tex[i] === '{') depth++;
    else if (tex[i] === '}') depth--;
  }
  segs.push({ text: false, s: tex.slice(start) });
  return segs.filter((x) => x.s !== '');
}

/** Renders prose, plain-text formulas, LaTeX, or any mix of them into safe HTML. */
export function renderTex(tex: string, display = false): string {
  if (!tex) return '';
  const wrap = (html: string) => `<span class="prose-question">${html}</span>`;
  if (!/\\[a-zA-Z\\]/.test(tex)) return wrap(prose(tex.replace(/\\(?=\s)/g, '')));

  const segs = split(tex);
  return segs.map(({ text, s }) => {
    if (text) return wrap(prose(s));
    const lines = s.includes('\\begin') ? [s] : s.split(/\\\\(?![a-zA-Z])/);
    return lines.map((line) => {
      const t = line.trim().replace(/\\+$/, '');
      if (!t) return ' ';
      return math(t, display && segs.length === 1) ?? wrap(prose(t));
    }).join('<br>');
  }).join('');
}