# App-Center

Todos os apps num lugar só: ferramentas, apps católicos, jogos e sites.
A maioria abre direto, sem login. O App-Center em si não pede login —
cada app cuida do seu, quando tem.

**No ar:** https://ederdandan.github.io/app-center/

## Como funciona

- A lista vive em `apps.json` (fonte única). Para adicionar um app,
  acrescente um item com `nome`, `categoria`, `descricao`, `versao`,
  `login`, `url`, `cor` e `icone` (ícone real do app em `icons/apps/`,
  baixado do manifest/site oficial de cada um; sem ícone, usa as iniciais).
- Os jogos **não** entram um a um: entra só o **Game Center**, e os
  jogos ficam lá dentro. O Game Center, por sua vez, aponta de volta
  para cá.
- Três layouts trocáveis em **Ajustes**: **1 · Gaveta** (grade de
  ícones), **2 · Vitrine** (cartões com descrição, padrão) e
  **3 · Central** (menu por categoria + lista com status). A escolha
  fica salva no aparelho.
- **Usuário local com foto** no menu (nome + foto da galeria/câmera ou
  avatar colorido): sem login e sem senha, salvo só no aparelho, apenas
  para aparecer no menu — não entra em nenhum app.
- **Troca de cores**: tema (Noite, Claro, DOS Tela Verde) e cor de
  destaque escolhível nos Ajustes.
- Contagem de visitas anônima via GoatCounter (`app-center`), sem cookies.
- Busca e filtro por categoria nos três layouts.
- PWA instalável e offline (service worker com `apps.json` rede-primeiro,
  para a lista nunca ficar velha).
- Ajustes com tema (Noite, Claro, DOS Tela Verde), tamanho da fonte
  e buscar atualização. Versão visível no rodapé.
- Item sem `url` aparece como **Em breve**, sem link.

## Rodar local

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Testes

```bash
node tests/test.mjs
```
