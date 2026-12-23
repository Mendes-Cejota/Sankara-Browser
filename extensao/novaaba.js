// O anel gira devagar e ao acaso: sorteia ângulo, lado e duração, pausa e repete.
// Só redesenha quando andou cerca de um pixel; a 75 quadros por segundo gastaria
// processador à toa num giro tão lento.
const anel = document.getElementById("anel");
const parado = matchMedia("(prefers-reduced-motion: reduce)");
const sorteio = (a, b) => a + Math.random() * (b - a);
const suave = (t) => t * t * (3 - 2 * t); // acelera e freia de leve
const PASSO = 0.4; // graus
let angulo = 0, giro = null, relogio = 0, antes = 0;

function quadro() {
  const agora = performance.now();
  giro.t = Math.min(1, giro.t + (agora - antes) / giro.duracao);
  antes = agora;
  angulo = giro.de + giro.tamanho * suave(giro.t);
  anel.style.transform = `rotate(${angulo.toFixed(2)}deg)`;
  if (giro.t >= 1) {
    angulo %= 360; giro = null;
    relogio = setTimeout(girar, sorteio(2000, 6000));
    return;
  }
  const porMs = Math.abs(giro.tamanho) * 6 * giro.t * (1 - giro.t) / giro.duracao;
  relogio = setTimeout(quadro, Math.min(200, Math.max(33, PASSO / porMs)));
}
function girar() {
  giro ??= { de: angulo, tamanho: sorteio(20, 140) * (Math.random() < 0.5 ? -1 : 1), duracao: sorteio(12000, 30000), t: 0 };
  antes = performance.now();
  quadro();
}
function conferir() {
  clearTimeout(relogio);
  if (!parado.matches && !document.hidden) girar();
}
document.addEventListener("visibilitychange", conferir);
parado.addEventListener("change", conferir);
conferir();

browser.storage.local.get("tema").then(({ tema }) => pintar(tema));
browser.storage.onChanged.addListener((m) => m.tema && pintar(m.tema.newValue));

// Avisa que apareceu; na abertura do navegador, isso acerta o foco no endereço
requestAnimationFrame(() => requestAnimationFrame(() => browser.runtime.sendMessage("pintou").catch(() => {})));
