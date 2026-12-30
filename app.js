'use strict';
const VERSION = '1.4.24';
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
function iconeHTML(a, classe) {
  if (a.icone) {
    return `<div class="icon ${classe || ''} ${a.iconeContain ? 'contain' : ''}"><img src="${esc(a.icone)}" alt="" loading="lazy" onerror="this.parentNode.textContent='${esc(iniciais(a.nome))}'"></div>`;
  }
  return `<div class="icon ${classe || ''}" style="background:${esc(a.cor)}">${esc(iniciais(a.nome))}</div>`;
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
      ${iconeHTML(a)}
      <h3>${esc(a.nome)}</h3>${badge(a)}
      <div style="margin-top:10px">${abrir(a)}</div>
    </div>`).join('')}</div>`;
}
function stage2(apps) {
  return `<div class="store-grid">${apps.map((a) => `
    <article class="store-card">
      ${iconeHTML(a, 'lg')}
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
          ${iconeHTML(a, 'sm')}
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
    markOpts();
  }));
$('q').addEventListener('input', render);
$('retry').addEventListener('click', () => location.reload());


// Troca de cores (cor de destaque + cor do avatar)
const CORES = [
  ['Amarelo', '#ffb703'], ['Laranja', '#fb8500'], ['Vermelho', '#e63946'],
  ['Rosa', '#f72585'], ['Roxo', '#7209b7'], ['Azul', '#4361ee'],
  ['Ciano', '#00b4d8'], ['Verde', '#2a9d8f'],
];
function montarSwatches(el, atual, aoEscolher) {
  el.innerHTML = CORES.map(([nome, cor]) =>
    `<button type="button" class="swatch ${cor === atual ? 'active' : ''}" data-cor="${cor}" title="${nome}" aria-label="${nome}" style="background:${cor}"></button>`).join('');
  el.querySelectorAll('[data-cor]').forEach((b) =>
    b.addEventListener('click', () => aoEscolher(b.dataset.cor)));
}
function corDestaque() {
  try { return localStorage.getItem('ac_accent') || '#ffb703'; } catch (e) { return '#ffb703'; }
}
function aplicarCorDestaque(cor) {
  document.documentElement.style.setProperty('--accent', cor);
  try { localStorage.setItem('ac_accent', cor); } catch (e) {}
  montarSwatches($('accent-row'), cor, aplicarCorDestaque);
}

// Usuário local: nome + foto só neste aparelho, sem login/senha,
// apenas para aparecer no menu. Não entra em nenhum app.
let usuario = null;
try { usuario = JSON.parse(localStorage.getItem('ac_user') || 'null'); } catch (e) { usuario = null; }
let rascunho = null; // {nome, foto, cor} enquanto o diálogo está aberto

function avatarHTML(u, classe) {
  if (u && u.foto) return `<span class="avatar ${classe || ''}"><img src="${u.foto}" alt=""></span>`;
  const letra = u && u.nome ? esc(u.nome.trim()[0].toUpperCase()) : '+';
  const cor = (u && u.cor) || '#4361ee';
  return `<span class="avatar ${classe || ''}" style="background:${esc(cor)}">${letra}</span>`;
}
function renderUsuario() {
  const btn = $('user-btn');
  if (usuario && usuario.nome) {
    btn.innerHTML = avatarHTML(usuario) + `<span class="user-name">${esc(usuario.nome)}</span>`;
    btn.setAttribute('aria-label', 'Usuário: ' + usuario.nome + ' — editar');
  } else {
    btn.innerHTML = avatarHTML(null) + '<span class="user-name">Criar usuário</span>';
    btn.setAttribute('aria-label', 'Criar usuário');
  }
}
function renderPreview() {
  $('user-preview').outerHTML = avatarHTML(rascunho, 'avatar-xl').replace('class="avatar', 'id="user-preview" class="avatar');
  $('user-photo-rm').hidden = !(rascunho && rascunho.foto);
  montarSwatches($('user-color-row'), (rascunho && rascunho.cor) || '#4361ee', (cor) => {
    rascunho.cor = cor; renderPreview();
  });
}
function abrirUsuario() {
  rascunho = usuario ? {...usuario} : {nome: '', foto: '', cor: '#4361ee'};
  $('user-title').textContent = usuario ? 'Seu usuário' : 'Criar usuário';
  $('user-name').value = rascunho.nome || '';
  $('user-delete').hidden = !usuario;
  $('user-error').textContent = '';
  renderPreview();
  $('user-dlg').showModal();
}
async function fotoComprimida(file) {
  const bmp = await createImageBitmap(file);
  const lado = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bmp, (bmp.width - lado) / 2, (bmp.height - lado) / 2, lado, lado, 0, 0, 256, 256);
  return canvas.toDataURL('image/jpeg', 0.85);
}
async function aoEscolherFoto(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  try {
    rascunho.foto = await fotoComprimida(file);
    $('user-error').textContent = '';
  } catch (e) {
    $('user-error').textContent = 'Não consegui ler essa foto. Tente outra imagem.';
  }
  renderPreview();
}
$('user-btn').addEventListener('click', abrirUsuario);
$('user-name').addEventListener('input', (e) => { rascunho.nome = e.target.value; renderPreview(); });
$('user-photo').addEventListener('change', (e) => aoEscolherFoto(e.target));
$('user-photo-cam').addEventListener('change', (e) => aoEscolherFoto(e.target));
$('user-photo-rm').addEventListener('click', () => { rascunho.foto = ''; renderPreview(); });
document.querySelectorAll('#user-dlg [data-close]').forEach((b) =>
  b.addEventListener('click', () => $('user-dlg').close()));
$('user-delete').addEventListener('click', () => {
  usuario = null;
  try { localStorage.removeItem('ac_user'); } catch (e) {}
  renderUsuario();
  $('user-dlg').close();
});
$('user-form').addEventListener('submit', (e) => {
  const nome = $('user-name').value.trim();
  if (!nome) {
    e.preventDefault();
    $('user-error').textContent = 'Escreva seu nome para criar o usuário.';
    $('user-name').focus();
    return;
  }
  usuario = {nome, foto: rascunho.foto || '', cor: rascunho.cor || '#4361ee'};
  try { localStorage.setItem('ac_user', JSON.stringify(usuario)); } catch (err) {
    $('user-error').textContent = 'A foto ficou grande demais para salvar neste aparelho. Tente outra.';
    e.preventDefault();
    return;
  }
  renderUsuario();
});

// Ajustes: layout, tema, cor, fonte, atualização
function markOpts() {
  document.querySelectorAll('#layout-row button').forEach((b) =>
    b.classList.toggle('active', Number(b.dataset.layout) === layout));
  montarSwatches($('accent-row'), corDestaque(), aplicarCorDestaque);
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
  try { aplicarCorDestaque(corDestaque()); } catch (e) {}
  try { renderUsuario(); } catch (e) {}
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
