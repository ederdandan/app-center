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

// jogos: só o Game Center, nenhum jogo individual
const jogos = apps.filter((a) => a.categoria === 'Jogos');
assert.deepEqual(jogos.map((a) => a.nome), ['Game Center'], 'só o Game Center na categoria Jogos');
for (const proibido of ['Ludo New', 'Ludo Supreme', 'Mahjong de Empurrar', 'Prisma Uno', 'Battle Wordle', 'Peregrinação']) {
  assert.ok(!apps.some((a) => a.nome === proibido), `${proibido} não entra individualmente`);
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
