import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const data = JSON.parse(readFileSync(new URL('../apps.json', import.meta.url), 'utf8'));
const apps = data.apps;
assert.ok(Array.isArray(apps) && apps.length >= 15, 'lista de apps presente');

// campos obrigatórios e URLs válidas quando existem
for (const a of apps) {
  for (const campo of ['nome', 'categoria', 'descricao', 'login', 'cor']) {
    assert.ok(a[campo], `${a.nome || '?'} sem ${campo}`);
  }
  if (a.url) assert.match(a.url, /^https:\/\//, `${a.nome} com URL não-https`);
}

// jogos: Game Center + todos os jogos individuais (decisao do Eder em 22/12/2026)
const jogos = apps.filter((a) => a.categoria === 'Jogos');
assert.ok(jogos.length >= 30, 'Game Center + jogos individuais');
assert.equal(jogos[0].nome, 'Game Center');
for (const esperado of ['Ludo New', 'Ludo Supreme', 'Mahjong de Empurrar', 'Prisma Uno', 'Battle Wordle', 'Verbum']) {
  assert.ok(apps.some((a) => a.nome === esperado), `${esperado} entra individualmente`);
}

// nada privado na lista pública
assert.ok(!apps.some((a) => /financeiro/i.test(a.nome)), 'Controle Financeiro fora da lista pública');

// em breve não tem link
for (const a of apps.filter((a) => a.categoria === 'Em breve')) {
  assert.equal(a.url, '', `${a.nome} (em breve) sem URL`);
}

// os 3 layouts existem e o 4º (prateleiras) não entrou
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const rotulo of ['1 · Gaveta', '2 · Vitrine', '3 · Central']) {
  assert.ok(html.includes(rotulo), `layout ${rotulo} presente`);
}
assert.ok(!html.includes('Prateleiras'), 'layout 4 (prateleiras) fora');

console.log(`OK — ${apps.length} itens, ${apps.filter((a) => a.url).length} com link, 3 layouts.`);

// v1.1.0: layout nos Ajustes, troca de cores, usuário com foto, GoatCounter
const ajustes = html.slice(html.indexOf('id="ajustes"'), html.indexOf('id="user-dlg"'));
assert.ok(ajustes.includes('data-layout="1"'), 'layout dentro do menu Ajustes');
assert.ok(!html.slice(0, html.indexOf('id="chips"')).includes('data-layout'), 'layout fora da tela inicial');
assert.ok(ajustes.includes('id="accent-row"'), 'troca de cores nos Ajustes');
assert.ok(html.includes('id="user-btn"'), 'usuário aparece no menu');
assert.ok(html.includes('id="user-photo"') && html.includes('capture="user"'), 'foto da galeria e da câmera');
assert.ok(html.includes('data-goatcounter="https://app-center.goatcounter.com/count"'), 'GoatCounter app-center');
const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(js.includes("localStorage.setItem('ac_user'"), 'usuário salvo só no aparelho');
assert.ok(js.includes("localStorage.setItem('ac_accent'"), 'cor de destaque salva no aparelho');
console.log('OK v1.1.0 — layout nos Ajustes, cores, usuário com foto e GoatCounter.');

assert.ok(!html.includes('class="hero"'), 'sem o bloco "Todos os apps, num lugar só"');
console.log('OK v1.1.1 — bloco inicial removido.');

// v1.1.2: sem mistura pagina nova + script velho
assert.ok(html.includes('app.js?v=1.4.1') && html.includes('style.css?v=1.4.1'), 'casca com versao na URL');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
assert.ok(sw.includes('ac-v9') && !sw.includes('caches.match(e.request).then((r) => r || fetch'), 'SW rede-primeiro para tudo');
console.log('OK v1.1.2 — cache sem mistura de versoes.');

assert.ok(apps.find((a)=>a.nome==='Santo Terço').url.includes('santo-terco'), 'Santo Terço com link pro site');
console.log('OK v1.4.0 — Santo Terço abrindo o site.');

import { existsSync } from 'node:fs';
for (const a of apps.filter((a) => a.url && a.icone)) {
  assert.ok(existsSync(new URL('../' + a.icone, import.meta.url)), `arquivo do ícone de ${a.nome} existe`);
}
assert.equal(apps.find((a) => a.nome === 'Sagrada Família').url, 'https://ederdandan.github.io/sagrada-familia/');
const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
assert.ok(css.includes('.badge{') && css.includes('white-space:normal'), 'tags quebram linha em vez de estourar');
console.log('OK v1.4.0 — ícones reais e tags sem estourar.');

const amigos = apps.find((a) => a.nome === 'Amigos da Viola de Atibaia');
assert.equal(amigos.categoria, 'Sites'); assert.ok(amigos.url.includes('amigosdavioladeatibaia-v1'));
assert.ok(apps.length >= 31, 'publicados antigos entraram');
console.log('OK v1.4.0 — Amigos da Viola e publicados antigos no App-Center.');

assert.ok(apps.filter((a) => a.url && a.icone).length >= 45, 'maioria com icone real');
console.log('OK v1.4.0 — todos os jogos tambem no App-Center.');

const estilo = apps.find((a) => a.nome === 'Estilo Rush: Duel');
assert.ok(estilo && estilo.categoria === 'Jogos', 'Estilo Rush na categoria Jogos');
assert.equal(estilo.url, 'https://ederdandan.github.io/tailor-master-duel/');
console.log('OK v1.4.1 — Estilo Rush: Duel no App-Center.');
