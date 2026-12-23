const $ = (id) => document.getElementById(id);
let atual = pintar(localStorage.getItem("tema"));

const doGrupo = (familia, claro) => TEMAS.filter((t) => t.familia === familia && t.claro === claro);
const marcar = (grupo, vale) => { for (const b of grupo.children) b.setAttribute("aria-checked", String(vale(b))); };

function escolher(t) {
  if (!t) return;
  atual = pintar(t.id);
  browser.storage.local.set({ tema: t.id });
  desenhar();
}
// Ao trocar de família ou de claro/escuro, mantém a mesma cor quando ela existe
function vizinho(familia, claro) {
  const opcoes = doGrupo(familia, claro);
  return opcoes.find((t) => t.cor && t.cor === atual.cor) ?? opcoes.find((t) => t.cor === "azul") ?? opcoes[0];
}

for (const b of $("modo").children) b.addEventListener("click", () => {
  const claro = b.dataset.claro === "true";
  if (claro !== atual.claro) escolher(vizinho(atual.familia, claro));
});
for (const f of FAMILIAS) {
  const b = document.createElement("button");
  b.setAttribute("role", "radio");
  b.dataset.familia = b.textContent = f;
  b.addEventListener("click", () => {
    if (f !== atual.familia) escolher(vizinho(f, atual.claro) ?? vizinho(f, !atual.claro));
  });
  $("familias").append(b);
}

function desenhar() {
  marcar($("modo"), (b) => (b.dataset.claro === "true") === atual.claro);
  for (const b of $("modo").children) b.disabled = !doGrupo(atual.familia, b.dataset.claro === "true").length;
  marcar($("familias"), (b) => b.dataset.familia === atual.familia);
  const opcoes = doGrupo(atual.familia, atual.claro);
  const foco = document.activeElement?.dataset.id;
  $("cores").classList.toggle("proprios", !atual.cor);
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
  $("nome").textContent = atual.cor ? `${atual.familia} ${atual.claro ? "claro" : "escuro"}, ${atual.cor}` : `${atual.familia}, ${atual.nome}`;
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
