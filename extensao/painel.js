const $ = (id) => document.getElementById(id);
let atual = pintar(localStorage.getItem("tema"));

// Cada família tem variantes: escuro e claro, ou as próprias (as quatro do Catppuccin)
const variante = (t) => t.variante ?? (t.claro ? "claro" : "escuro");
const variantes = (familia) => [...new Set(TEMAS.filter((t) => t.familia === familia).map(variante))];
const doGrupo = (familia, v) => TEMAS.filter((t) => t.familia === familia && variante(t) === v);
const marcar = (grupo, vale) => { for (const b of grupo.children) b.setAttribute("aria-checked", String(vale(b))); };

function escolher(t) {
  if (!t) return;
  atual = pintar(t.id);
  browser.storage.local.set({ tema: t.id });
  desenhar();
}
// Ao trocar de família ou variante, mantém a mesma cor quando ela existe
function vizinho(familia, v) {
  const opcoes = doGrupo(familia, v);
  return opcoes.find((t) => t.cor && t.cor === atual.cor) ?? opcoes.find((t) => t.cor === "azul") ?? opcoes[0];
}
// Ao trocar de família, prefere continuar no claro ou no escuro
function primeira(familia) {
  const vs = variantes(familia);
  return vs.find((v) => v === variante(atual)) ?? vs.find((v) => doGrupo(familia, v)[0].claro === atual.claro) ?? vs[0];
}

for (const f of FAMILIAS) {
  const b = document.createElement("button");
  b.setAttribute("role", "radio");
  b.dataset.familia = b.textContent = f;
  b.addEventListener("click", () => {
    if (f !== atual.familia) escolher(vizinho(f, primeira(f)));
  });
  $("familias").append(b);
}

function desenhar() {
  const focoModo = document.activeElement?.dataset.variante;
  $("modo").replaceChildren(...variantes(atual.familia).map((v) => {
    const b = document.createElement("button");
    b.setAttribute("role", "radio");
    b.dataset.variante = v;
    b.textContent = v[0].toUpperCase() + v.slice(1);
    b.addEventListener("click", () => v !== variante(atual) && escolher(vizinho(atual.familia, v)));
    return b;
  }));
  marcar($("modo"), (b) => b.dataset.variante === variante(atual));
  if (focoModo) $("modo").querySelector('[aria-checked="true"]')?.focus();
  marcar($("familias"), (b) => b.dataset.familia === atual.familia);
  const opcoes = doGrupo(atual.familia, variante(atual));
  const foco = document.activeElement?.dataset.id;
  $("cores").classList.toggle("proprios", !atual.cor);
  $("cores").classList.toggle("muitas", opcoes.length > 8);
  $("cores").replaceChildren(...opcoes.map((t) => {
    const b = document.createElement("button");
    b.dataset.id = t.id;
    b.title = t.cor ?? t.nome;
    b.setAttribute("role", "radio");
    b.setAttribute("aria-label", t.cor ?? t.nome);
    const bola = document.createElement("i");
    bola.style.background = t.cor ? t.destaque : `linear-gradient(135deg, ${t.janela} 50%, ${t.destaque} 50%)`;
    b.append(bola);
    if (!t.cor) b.append(t.nome);
    b.addEventListener("click", () => escolher(t));
    return b;
  }));
  marcar($("cores"), (b) => b.dataset.id === atual.id);
  if (foco) $("cores").querySelector(`[data-id="${foco}"]`)?.focus();
  $("nome").textContent = atual.cor ? `${atual.familia} ${variante(atual)}, ${atual.cor}` : `${atual.familia}, ${atual.nome}`;
}
desenhar();
browser.storage.local.get("tema").then(({ tema }) => { atual = pintar(tema); desenhar(); });

// Setas andam dentro de cada grupo de opções
document.addEventListener("keydown", (e) => {
  const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  const grupo = e.target.closest?.('[role="radiogroup"]');
  if (!passo || !grupo) return;
  e.preventDefault();
  const botoes = [...grupo.children].filter((b) => !b.disabled);
  const alvo = botoes[(botoes.indexOf(e.target) + passo + botoes.length) % botoes.length];
  alvo?.focus();
  alvo?.click();
});

const marcarVideo = (modo) => marcar($("video"), (b) => b.dataset.modo === modo);
for (const b of $("video").children) b.addEventListener("click", () => {
  marcarVideo(b.dataset.modo);
  browser.sankara.gravarVideo(b.dataset.modo);
});
browser.sankara.lerVideo().then(marcarVideo);

$("ajuda").addEventListener("click", async () => {
  await browser.tabs.create({ url: "ajuda.html" });
  window.close();
});

const mostrarPadrao = (sim) => {
  const b = $("padrao");
  b.hidden = sim === null;
  b.disabled = sim;
  b.textContent = sim ? "✓ Sankara é o navegador padrão" : "Definir como navegador padrão";
};
browser.sankara.padrao().then(mostrarPadrao, () => mostrarPadrao(null));
$("padrao").addEventListener("click", async () => {
  $("padrao").disabled = true;
  const ok = await browser.sankara.definirPadrao();
  mostrarPadrao(ok);
  if (!ok) $("padrao").textContent = "Não deu. Use as configurações do sistema";
});
$("versao").addEventListener("click", async () => {
  const b = $("versao");
  b.disabled = true;
  b.textContent = "Procurando…";
  try {
    const nova = await browser.sankara.procurar();
    if (nova) return window.close(); // o aviso aparece no navegador
    b.textContent = "✓ Você já tem a versão mais nova";
  } catch {
    b.textContent = "Sem resposta. Confira a internet";
  }
  b.disabled = false;
});

const botoesRedes = [...$("redes").children];
browser.sankara.lerRedes().then((l) => { for (const b of botoesRedes) b.setAttribute("aria-pressed", l.includes(b.dataset.rede)); });
for (const b of botoesRedes) b.addEventListener("click", () => {
  b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  browser.sankara.gravarRedes(botoesRedes.filter((x) => x.getAttribute("aria-pressed") === "true").map((x) => x.dataset.rede));
});
