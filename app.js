'use strict';
const VERSION = '1.0.0';
let APPS = [];
let layout = 2;
let filtro = 'Todos';

try {
  const q = new URLSearchParams(location.search).get('layout');
  const saved = localStorage.getItem('ac_layout');
  const v = q || saved;
  if (/^[123]$/.test(v || '')) layout = Number(v);
} catch (e) { /* sem storage */ }

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iniciais = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

function badge(a) {
  if (a.categoria === 'Em breve') return `<span class="badge soon">${esc(a.login)}</span>`;
  if (/^Sem login/.test(a.login)) return `<span class="badge ok">${esc(a.login)}</span>`;
  return `<span class="badge login">${esc(a.login)}</span>`;
}
function abrir(a) {
  return a.url
    ? `<a class="open" href="${esc(a.url)}" target="_blank" rel="noopener">Abrir</a>`
    : `<span class="open">Em breve</span>`;
}
function lista() {
  const q = $('q').value.trim().toLowerCase();
  return APPS.filter((a) => (filtro === 'Todos' || a.categoria === filtro) &&
    (!q || (a.nome + ' ' + a.descricao + ' ' + a.categoria).toLowerCase().includes(q)));
}
function categorias() { return ['Todos', ...new Set(APPS.map((a) => a.categoria))]; }

function renderChips() {
  $('chips').innerHTML = categorias().map((c) =>
    `<button type="button" class="${c === filtro ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  document.querySelectorAll('[data-cat]').forEach((b) =>
    b.addEventListener('click', () => { filtro = b.dataset.cat; render(); }));
  document.querySelectorAll('[data-layout]').forEach((b) =>
    b.classList.toggle('active', Number(b.dataset.layout) === layout));
}

function stage1(apps) {
  return `<div class="grid-icons">${apps.map((a) => `
    <div class="app-tile">
      <div class="icon" style="background:${esc(a.cor)}">${esc(iniciais(a.nome))}</div>
      <h3>${esc(a.nome)}</h3>${badge(a)}
      <div style="margin-top:10px">${abrir(a)}</div>
    </div>`).join('')}</div>`;
}
function stage2(apps) {
  return `<div class="store-grid">${apps.map((a) => `
    <article class="store-card">
      <div class="icon lg" style="background:${esc(a.cor)}">${esc(iniciais(a.nome))}</div>
      <div>
        <h3>${esc(a.nome)} ${a.versao ? `<small>${esc(a.versao)}</small>` : ''}</h3>
        <p>${esc(a.descricao)}</p>
        <div class="badges"><span class="badge">${esc(a.categoria)}</span>${badge(a)}</div>
        ${abrir(a)}
      </div>
    </article>`).join('')}</div>`;
}
function stage3(apps) {
  const semLogin = APPS.filter((a) => /^Sem login/.test(a.login)).length;
  const comLogin = APPS.filter((a) => a.url && !/^Sem login/.test(a.login)).length;
  const emBreve = APPS.filter((a) => a.categoria === 'Em breve').length;
  return `<div class="dash">
    <aside class="side"><h3>Categorias</h3>
      ${categorias().map((c) => `<button type="button" class="${c === filtro ? 'active' : ''}" data-cat="${esc(c)}"><span>${esc(c)}</span><span>${c === 'Todos' ? APPS.length : APPS.filter((a) => a.categoria === c).length}</span></button>`).join('')}
      <p>Sem login no App-Center. Layout, tema e fonte ficam salvos só neste aparelho.</p>
    </aside>
    <div>
      <div class="stats">
        <div class="stat"><b>${APPS.length}</b><span>itens no total</span></div>
        <div class="stat"><b>${semLogin}</b><span>abrem sem login</span></div>
        <div class="stat"><b>${comLogin}</b><span>com login no próprio app</span></div>
        <div class="stat"><b>${emBreve}</b><span>em breve</span></div>
      </div>
      <div class="rows">${apps.map((a) => `
        <div class="row">
          <div class="icon sm" style="background:${esc(a.cor)}">${esc(iniciais(a.nome))}</div>
          <div class="grow"><h3>${esc(a.nome)} ${a.versao ? `<small>${esc(a.versao)}</small>` : ''}</h3><p>${esc(a.descricao)}</p></div>
          ${badge(a)}${abrir(a)}
        </div>`).join('')}</div>
    </div>
  </div>`;
}

function render() {
  renderChips();
  const apps = lista();
  $('empty').hidden = apps.length > 0;
  $('stage').innerHTML = apps.length ? {1: stage1, 2: stage2, 3: stage3}[layout](apps) : '';
  // botões de categoria da barra lateral (layout 3)
  document.querySelectorAll('.side [data-cat]').forEach((b) =>
    b.addEventListener('click', () => { filtro = b.dataset.cat; render(); }));
}

document.querySelectorAll('[data-layout]').forEach((b) =>
  b.addEventListener('click', () => {
    layout = Number(b.dataset.layout);
    try { localStorage.setItem('ac_layout', String(layout)); } catch (e) {}
    render();
  }));
$('q').addEventListener('input', render);
$('retry').addEventListener('click', () => location.reload());

// Ajustes: tema, fonte, atualização
function markOpts() {
  const theme = document.documentElement.dataset.theme;
  document.querySelectorAll('#theme-row button').forEach((b) =>
    b.classList.toggle('active', b.dataset.theme === theme));
  let font = '100';
  try { font = localStorage.getItem('ac_font') || '100'; } catch (e) {}
  document.querySelectorAll('#font-row button').forEach((b) =>
    b.classList.toggle('active', b.dataset.font === font));
}
$('ajustes-btn').addEventListener('click', () => { markOpts(); $('ajustes').showModal(); });
document.querySelectorAll('#theme-row button').forEach((b) =>
  b.addEventListener('click', () => {
    document.documentElement.dataset.theme = b.dataset.theme;
    try { localStorage.setItem('ac_theme', b.dataset.theme); } catch (e) {}
    markOpts();
  }));
document.querySelectorAll('#font-row button').forEach((b) =>
  b.addEventListener('click', () => {
    document.documentElement.style.fontSize = b.dataset.font + '%';
    try { localStorage.setItem('ac_font', b.dataset.font); } catch (e) {}
    markOpts();
  }));
$('update-btn').addEventListener('click', async () => {
  const msg = $('update-msg');
  msg.textContent = 'Procurando atualização…';
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    }
    msg.textContent = 'Você já está na versão mais recente (v' + VERSION + '). Recarregando para conferir…';
    setTimeout(() => location.reload(), 700);
  } catch (e) {
    msg.textContent = 'Não consegui conferir agora. Tente de novo com internet.';
  }
});

async function init() {
  $('version').textContent = 'v' + VERSION;
  try {
    const r = await fetch('apps.json', {cache: 'no-cache'});
    if (!r.ok) throw new Error(r.status);
    const data = await r.json();
    APPS = data.apps || [];
    render();
  } catch (e) {
    $('error').hidden = false;
  }
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
init();
